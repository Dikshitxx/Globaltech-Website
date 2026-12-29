import { cleanRichText } from "@/lib/rich-text";
import { slugify } from "@/lib/slug";

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function inlineHtml(value) {
  if (typeof value === "string") return escapeHtml(value);
  return value
    .map((part) =>
      typeof part === "string"
        ? escapeHtml(part)
        : `<a href="${escapeHtml(part.href)}">${escapeHtml(part.label)}</a>`,
    )
    .join("");
}

export function blogBlocksToHtml(blocks) {
  const html = blocks
    .map((block) => {
      if (block.type === "paragraph") return `<p>${inlineHtml(block.content)}</p>`;
      if (block.type === "heading") return `<h${block.level}>${escapeHtml(block.text)}</h${block.level}>`;
      if (block.type === "list") {
        const tag = block.ordered ? "ol" : "ul";
        return `<${tag}>${block.items.map((item) => `<li>${inlineHtml(item)}</li>`).join("")}</${tag}>`;
      }
      if (block.type === "quote") {
        return `<blockquote><p>${escapeHtml(block.text)}</p>${block.attribution ? `<p><em>${escapeHtml(block.attribution)}</em></p>` : ""}</blockquote>`;
      }
      if (block.type === "code") {
        return `<pre><code>${escapeHtml(block.code)}</code></pre>`;
      }
      if (block.type === "image") {
        return `<p><img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt)}" /></p>${block.caption ? `<p><em>${escapeHtml(block.caption)}</em></p>` : ""}`;
      }
      if (block.type === "table") {
        const headers = block.headers.map((value) => `<th>${escapeHtml(value)}</th>`).join("");
        const rows = block.rows.map((row) => `<tr>${row.map((value) => `<td>${escapeHtml(value)}</td>`).join("")}</tr>`).join("");
        return `<table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>`;
      }
      return "";
    })
    .join("\n");
  return cleanRichText(html, { allowImages: true });
}

/** Add each demo once. The published flag is deliberately fixed false for every imported record. */
export async function importDemoBlogPosts(tx, posts) {
  let created = 0;
  let skipped = 0;

  for (const source of posts) {
    const existing = await tx.blogPost.findUnique({ where: { slug: source.slug }, select: { id: true } });
    if (existing) {
      skipped += 1;
      continue;
    }

    const category = await tx.blogCategory.upsert({
      where: { slug: slugify(source.category) },
      update: {},
      create: { name: source.category, slug: slugify(source.category) },
    });
    const tags = [];
    for (const name of new Set(source.tags)) {
      const slug = slugify(name);
      if (!slug) continue;
      const tag = await tx.blogTag.upsert({ where: { slug }, update: {}, create: { name, slug } });
      tags.push({ id: tag.id });
    }

    await tx.blogPost.create({
      data: {
        title: source.title,
        slug: source.slug,
        excerpt: source.excerpt,
        content: blogBlocksToHtml(source.content),
        featuredImage: source.cover.src,
        featuredImageAlt: source.cover.alt,
        featured: Boolean(source.featured),
        published: false,
        publishedAt: new Date(`${source.publishedAt}T12:00:00.000Z`),
        categoryId: category.id,
        tags: { connect: tags },
      },
    });
    created += 1;
  }
  return { created, skipped };
}
