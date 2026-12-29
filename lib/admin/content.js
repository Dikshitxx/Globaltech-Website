import { HttpError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { cleanRichText } from "@/lib/rich-text";
import { slugify } from "@/lib/slug";
import { audit } from "./rbac.js";

/** Admin writes for website content: pages, blog posts, blog categories/tags and FAQs.
 * Every change is sanitized, runs in a transaction and is written to the audit log. */

const conflict = (field, message) => new HttpError(409, message, { [field]: [message] });
/** Map a unique-slug violation to a field error the form can show. */
async function uniqueSlug(work, message = "This URL slug is already used. Choose another one.") {
  try {
    return await work();
  } catch (e) {
    if (e?.code === "P2002") throw conflict("slug", message);
    throw e;
  }
}
const notFound = (what) => new HttpError(404, `${what} not found.`);

/** Normalise positions to 10, 20, 30… after moving one row up or down. */
async function moveRow(tx, model, id, direction, orderBy) {
  const rows = await tx[model].findMany({ orderBy, select: { id: true } });
  const i = rows.findIndex((r) => r.id === id);
  if (i < 0) throw notFound("Item");
  const j = direction === "up" ? i - 1 : i + 1;
  if (j < 0 || j >= rows.length) return false;
  [rows[i], rows[j]] = [rows[j], rows[i]];
  for (const [n, r] of rows.entries()) await tx[model].update({ where: { id: r.id }, data: { position: (n + 1) * 10 } });
  return true;
}

/* ---------- Pages ---------- */
const nextPosition = async (tx, model) => ((await tx[model].aggregate({ _max: { position: true } }))._max.position ?? 0) + 10;

export async function savePage(req, user, id, input) {
  return uniqueSlug(() =>
    prisma.$transaction(async (tx) => {
      const existing = id ? await tx.contentPage.findUnique({ where: { id } }) : null;
      if (id && !existing) throw notFound("Page");
      const system = existing && existing.kind !== "CUSTOM";
      const data = {
        title: input.title,
        content: cleanRichText(input.content),
        published: input.published,
        showInFooter: input.showInFooter,
        metaTitle: input.metaTitle ?? null,
        metaDescription: input.metaDescription ?? null,
        metaKeywords: input.metaKeywords ?? null,
        ogImage: input.ogImage ?? null,
        updatedById: user.id,
        ...(system ? {} : { slug: input.slug }),
        ...(input.position !== undefined ? { position: input.position } : {}),
        ...(input.published && !existing?.publishedAt ? { publishedAt: new Date() } : {}),
      };
      const page = existing
        ? await tx.contentPage.update({ where: { id }, data })
        : await tx.contentPage.create({ data: { ...data, kind: "CUSTOM", position: input.position ?? (await nextPosition(tx, "contentPage")) } });
      await audit(tx, {
        actor: user, req, action: existing ? "page.update" : "page.create", targetType: "page", targetId: page.id,
        summary: `${existing ? "Updated" : "Created"} page “${page.title}”${page.published ? "" : " (unpublished)"}`,
      });
      return page;
    }),
  );
}

export async function setPagePublished(req, user, id, published) {
  return prisma.$transaction(async (tx) => {
    const page = await tx.contentPage.findUnique({ where: { id } });
    if (!page) throw notFound("Page");
    const saved = await tx.contentPage.update({
      where: { id },
      data: { published, updatedById: user.id, ...(published && !page.publishedAt ? { publishedAt: new Date() } : {}) },
    });
    await audit(tx, { actor: user, req, action: published ? "page.publish" : "page.unpublish", targetType: "page", targetId: id, summary: `${published ? "Published" : "Unpublished"} page “${page.title}”` });
    return saved;
  });
}

export async function deletePage(req, user, id) {
  return prisma.$transaction(async (tx) => {
    const page = await tx.contentPage.findUnique({ where: { id } });
    if (!page) throw notFound("Page");
    if (page.kind !== "CUSTOM") throw new HttpError(409, `“${page.title}” is a built-in page. Unpublish it or hide it from the footer instead.`);
    await tx.contentPage.delete({ where: { id } });
    await audit(tx, { actor: user, req, action: "page.delete", targetType: "page", targetId: id, summary: `Deleted page “${page.title}” (/${page.slug})` });
    return page;
  });
}

export const movePage = (req, user, id, direction) =>
  prisma.$transaction(async (tx) => {
    const moved = await moveRow(tx, "contentPage", id, direction, [{ position: "asc" }, { id: "asc" }]);
    if (moved) await audit(tx, { actor: user, req, action: "page.reorder", targetType: "page", targetId: id, summary: `Moved a page ${direction}` });
    return moved;
  });

/* ---------- Blog posts ---------- */
async function tagIds(tx, names) {
  const seen = new Map();
  for (const name of names) {
    const slug = slugify(name);
    if (slug && !seen.has(slug)) seen.set(slug, name.trim());
  }
  const ids = [];
  for (const [slug, name] of seen) {
    const tag = await tx.blogTag.upsert({ where: { slug }, update: {}, create: { name, slug } });
    ids.push({ id: tag.id });
  }
  return ids;
}

export async function savePost(req, user, id, input) {
  return uniqueSlug(() =>
    prisma.$transaction(async (tx) => {
      const existing = id ? await tx.blogPost.findUnique({ where: { id } }) : null;
      if (id && !existing) throw notFound("Post");
      if (input.categoryId && !(await tx.blogCategory.findUnique({ where: { id: input.categoryId }, select: { id: true } })))
        throw new HttpError(422, "Choose an existing category.", { categoryId: ["Choose an existing category"] });
      const content = cleanRichText(input.content, { allowImages: true });
      if (!content) throw new HttpError(422, "Please check the highlighted fields.", { content: ["Write the post content"] });
      const publishedAt = input.publishedAt
        ? new Date(input.publishedAt)
        : input.published
          ? (existing?.publishedAt ?? (existing?.published ? null : new Date()))
          : (existing?.publishedAt ?? null);
      const data = {
        title: input.title,
        slug: input.slug,
        excerpt: input.excerpt ?? null,
        content,
        featuredImage: input.featuredImage ?? null,
        featuredImageAlt: input.featuredImageAlt ?? "",
        featured: input.featured ?? false,
        ogImage: input.ogImage ?? null,
        metaTitle: input.metaTitle ?? null,
        metaDescription: input.metaDescription ?? null,
        metaKeywords: input.metaKeywords ?? null,
        published: input.published,
        publishedAt,
        categoryId: input.categoryId ?? null,
        tags: { set: [], connect: await tagIds(tx, input.tags || []) },
      };
      const post = existing
        ? await tx.blogPost.update({ where: { id }, data })
        : await tx.blogPost.create({ data: { ...data, tags: { connect: data.tags.connect }, authorId: user.id } });
      await audit(tx, {
        actor: user, req, action: existing ? "blog.update" : "blog.create", targetType: "blog", targetId: post.id,
        summary: `${existing ? "Updated" : "Created"} blog post “${post.title}”${post.published ? "" : " (draft)"}`,
      });
      return post;
    }),
  );
}

export async function setPostPublished(req, user, id, published) {
  return prisma.$transaction(async (tx) => {
    const post = await tx.blogPost.findUnique({ where: { id } });
    if (!post) throw notFound("Post");
    const saved = await tx.blogPost.update({ where: { id }, data: { published, ...(published && !post.publishedAt ? { publishedAt: new Date() } : {}) } });
    await audit(tx, { actor: user, req, action: published ? "blog.publish" : "blog.unpublish", targetType: "blog", targetId: id, summary: `${published ? "Published" : "Unpublished"} blog post “${post.title}”` });
    return saved;
  });
}

export async function deletePost(req, user, id) {
  return prisma.$transaction(async (tx) => {
    const post = await tx.blogPost.findUnique({ where: { id } });
    if (!post) throw notFound("Post");
    await tx.blogPost.delete({ where: { id } });
    await audit(tx, { actor: user, req, action: "blog.delete", targetType: "blog", targetId: id, summary: `Deleted blog post “${post.title}”` });
    return post;
  });
}

/* ---------- Blog categories & tags ---------- */
export async function saveCategory(req, user, id, input) {
  return uniqueSlug(
    () =>
      prisma.$transaction(async (tx) => {
        if (id && !(await tx.blogCategory.findUnique({ where: { id }, select: { id: true } }))) throw notFound("Category");
        const data = { name: input.name, slug: input.slug, description: input.description ?? null, position: input.position ?? 0 };
        const row = id ? await tx.blogCategory.update({ where: { id }, data }) : await tx.blogCategory.create({ data });
        await audit(tx, { actor: user, req, action: id ? "blog.category.update" : "blog.category.create", targetType: "blogCategory", targetId: row.id, summary: `${id ? "Updated" : "Created"} blog category “${row.name}”` });
        return row;
      }),
    "A category with this slug already exists.",
  );
}
export async function deleteCategory(req, user, id) {
  return prisma.$transaction(async (tx) => {
    const row = await tx.blogCategory.findUnique({ where: { id }, include: { _count: { select: { posts: true } } } });
    if (!row) throw notFound("Category");
    await tx.blogCategory.delete({ where: { id } });
    await audit(tx, { actor: user, req, action: "blog.category.delete", targetType: "blogCategory", targetId: id, summary: `Deleted blog category “${row.name}” (${row._count.posts} posts left uncategorised)` });
    return row;
  });
}
export async function saveTag(req, user, id, input) {
  return uniqueSlug(
    () =>
      prisma.$transaction(async (tx) => {
        if (id && !(await tx.blogTag.findUnique({ where: { id }, select: { id: true } }))) throw notFound("Tag");
        const row = id ? await tx.blogTag.update({ where: { id }, data: input }) : await tx.blogTag.create({ data: input });
        await audit(tx, { actor: user, req, action: id ? "blog.tag.update" : "blog.tag.create", targetType: "blogTag", targetId: row.id, summary: `${id ? "Updated" : "Created"} blog tag “${row.name}”` });
        return row;
      }),
    "A tag with this slug already exists.",
  );
}
export async function deleteTag(req, user, id) {
  return prisma.$transaction(async (tx) => {
    const row = await tx.blogTag.findUnique({ where: { id } });
    if (!row) throw notFound("Tag");
    await tx.blogTag.delete({ where: { id } });
    await audit(tx, { actor: user, req, action: "blog.tag.delete", targetType: "blogTag", targetId: id, summary: `Deleted blog tag “${row.name}”` });
    return row;
  });
}

/* ---------- FAQs ---------- */
export async function saveFaq(req, user, id, input) {
  return prisma.$transaction(async (tx) => {
    const existing = id ? await tx.faq.findUnique({ where: { id } }) : null;
    if (id && !existing) throw notFound("FAQ");
    const answer = cleanRichText(input.answer);
    if (!answer) throw new HttpError(422, "Please check the highlighted fields.", { answer: ["Write the answer"] });
    const data = {
      question: input.question,
      answer,
      category: input.category,
      featured: input.featured,
      published: input.published,
      ...(input.position !== undefined ? { position: input.position } : {}),
    };
    const faq = existing
      ? await tx.faq.update({ where: { id }, data })
      : await tx.faq.create({ data: { ...data, position: input.position ?? (await nextPosition(tx, "faq")) } });
    await audit(tx, { actor: user, req, action: existing ? "faq.update" : "faq.create", targetType: "faq", targetId: faq.id, summary: `${existing ? "Updated" : "Created"} FAQ “${faq.question.slice(0, 120)}”` });
    return faq;
  });
}
export async function setFaqPublished(req, user, id, published) {
  return prisma.$transaction(async (tx) => {
    const faq = await tx.faq.findUnique({ where: { id } });
    if (!faq) throw notFound("FAQ");
    const saved = await tx.faq.update({ where: { id }, data: { published } });
    await audit(tx, { actor: user, req, action: published ? "faq.publish" : "faq.unpublish", targetType: "faq", targetId: id, summary: `${published ? "Published" : "Unpublished"} FAQ “${faq.question.slice(0, 120)}”` });
    return saved;
  });
}
export async function deleteFaq(req, user, id) {
  return prisma.$transaction(async (tx) => {
    const faq = await tx.faq.findUnique({ where: { id } });
    if (!faq) throw notFound("FAQ");
    await tx.faq.delete({ where: { id } });
    await audit(tx, { actor: user, req, action: "faq.delete", targetType: "faq", targetId: id, summary: `Deleted FAQ “${faq.question.slice(0, 120)}”` });
    return faq;
  });
}
export const moveFaq = (req, user, id, direction) =>
  prisma.$transaction(async (tx) => {
    const moved = await moveRow(tx, "faq", id, direction, [{ position: "asc" }, { id: "asc" }]);
    if (moved) await audit(tx, { actor: user, req, action: "faq.reorder", targetType: "faq", targetId: id, summary: `Moved an FAQ ${direction}` });
    return moved;
  });
