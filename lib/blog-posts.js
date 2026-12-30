import { prisma } from "@/lib/prisma";
import { containsInsensitive } from "@/lib/database-query";
import { cleanRichText } from "@/lib/rich-text";
import { getArticleHeadings, getReadingTime } from "@/lib/blog-posts.shared";

const publicWhere = (now) => ({
  published: true,
  OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
});

function addHeadingIds(html) {
  const headings = getArticleHeadings(html);
  let index = 0;
  return html.replace(/<h([23])\b[^>]*>/gi, (opening, level) => {
    const heading = headings[index++];
    return `<h${level}${heading ? ` id="${heading.id}"` : ""}>`;
  });
}

function localImage(value) {
  return typeof value === "string" && /^\/(?!\/)(?:media|images)\/[\w./()-]+$/.test(value) && !value.includes("..")
    ? value
    : null;
}

function toPublicPost(row) {
  const content = addHeadingIds(cleanRichText(row.content, { allowImages: true }));
  const post = {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt || content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 300),
    metaTitle: row.metaTitle ?? undefined,
    metaDescription: row.metaDescription ?? undefined,
    ogImage: localImage(row.ogImage) ?? undefined,
    category: row.category?.name ?? "Insights",
    tags: row.tags.map((tag) => tag.name),
    publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    cover: {
      src: localImage(row.featuredImage) ?? "/images/hero/hero-technology.jpg",
      alt: row.featuredImageAlt || row.title,
    },
    featured: row.featured,
    content,
    ...(row.author
      ? {
          author: {
            name: [row.author.firstName, row.author.lastName].filter(Boolean).join(" "),
            image: localImage(row.author.avatarUrl) ?? undefined,
          },
        }
      : {}),
  };
  return { ...post, readingTimeMinutes: getReadingTime(post) };
}

const postInclude = {
  category: { select: { name: true } },
  tags: { orderBy: { name: "asc" }, select: { name: true } },
  author: { select: { firstName: true, lastName: true, avatarUrl: true } },
};
const postOrder = [{ publishedAt: "desc" }, { updatedAt: "desc" }, { id: "desc" }];

/** @returns {Promise<import("@/lib/blog-posts.shared").BlogPost[]>} */
export async function getPublicBlogPosts(now = new Date()) {
  const rows = await prisma.blogPost.findMany({
    where: publicWhere(now),
    include: postInclude,
    orderBy: postOrder,
  });
  return rows.map(toPublicPost);
}

/** Fetch one bounded slice for the public archive without loading every post body. */
export async function getPublicBlogPostsPage({ skip = 0, take = 12, now = new Date(), query = "", category } = {}) {
  const offset = Number.isSafeInteger(skip) && skip >= 0 ? Math.min(skip, 100_000) : 0;
  const pageSize = Number.isSafeInteger(take) && take > 0 ? Math.min(take, 24) : 12;
  const filters = [publicWhere(now)];
  if (category) filters.push({ category: { is: { name: category } } });
  const search = typeof query === "string" ? query.trim() : "";
  if (search) {
    filters.push({
      OR: [
        { title: containsInsensitive(search) },
        { excerpt: containsInsensitive(search) },
        { category: { is: { name: containsInsensitive(search) } } },
        { tags: { some: { name: containsInsensitive(search) } } },
      ],
    });
  }
  const rows = await prisma.blogPost.findMany({
    where: { AND: filters },
    include: postInclude,
    orderBy: postOrder,
    skip: offset,
    take: pageSize + 1,
  });
  return { posts: rows.slice(0, pageSize).map(toPublicPost), hasMore: rows.length > pageSize };
}

export async function getPublicBlogCategories(now = new Date()) {
  const rows = await prisma.blogCategory.findMany({
    where: { posts: { some: publicWhere(now) } },
    orderBy: [{ position: "asc" }, { name: "asc" }],
    select: { name: true },
  });
  return rows.map((row) => row.name);
}

export async function getLatestPublicBlogPosts(take = 3, now = new Date()) {
  return (await getPublicBlogPostsPage({ skip: 0, take, now })).posts;
}

export async function getFeaturedPublicBlogPost(now = new Date()) {
  const row = await prisma.blogPost.findFirst({
    where: { ...publicWhere(now), featured: true },
    include: postInclude,
    orderBy: postOrder,
  });
  return row ? toPublicPost(row) : null;
}

/** @returns {Promise<import("@/lib/blog-posts.shared").BlogPost | null>} */
export async function getPublicBlogPostBySlug(slug, now = new Date()) {
  const row = await prisma.blogPost.findFirst({
    where: { ...publicWhere(now), slug },
    include: postInclude,
  });
  return row ? toPublicPost(row) : null;
}

/** @param {import("@/lib/blog-posts.shared").BlogPost} post
 * @returns {Promise<import("@/lib/blog-posts.shared").BlogPost[]>} */
export async function getRelatedPublicBlogPosts(post, limit = 3, now = new Date()) {
  const tags = [...new Set(post.tags)];
  const candidates = await prisma.blogPost.findMany({
    where: {
      ...publicWhere(now),
      slug: { not: post.slug },
      OR: [
        { category: { is: { name: post.category } } },
        ...(tags.length ? [{ tags: { some: { name: { in: tags } } } }] : []),
      ],
    },
    include: postInclude,
    orderBy: postOrder,
    take: Math.min(Math.max(limit * 8, limit), 24),
  });
  const posts = candidates.map(toPublicPost);
  const categories = new Set([post.category.toLocaleLowerCase()]);
  const tagSet = new Set(tags.map((tag) => tag.toLocaleLowerCase()));
  return posts
    .map((candidate) => ({
      post: candidate,
      relevance:
        Number(categories.has(candidate.category.toLocaleLowerCase())) * 2 +
        candidate.tags.filter((tag) => tagSet.has(tag.toLocaleLowerCase())).length,
    }))
    .filter((candidate) => candidate.relevance > 0)
    .sort(
      (first, second) =>
        second.relevance - first.relevance ||
        second.post.publishedAt.localeCompare(first.post.publishedAt),
    )
    .slice(0, limit)
    .map(({ post: related }) => related);
}

/** @param {import("@/lib/blog-posts.shared").BlogPost} post
 * @returns {Promise<{newerPost?: import("@/lib/blog-posts.shared").BlogPost, olderPost?: import("@/lib/blog-posts.shared").BlogPost}>} */
export async function getPublicBlogNeighbors(post, now = new Date()) {
  const cursor = { slug: post.slug };
  const [newerRows, olderRows] = await Promise.all([
    prisma.blogPost.findMany({
      where: publicWhere(now),
      cursor,
      skip: 1,
      take: -1,
      orderBy: postOrder,
      include: postInclude,
    }),
    prisma.blogPost.findMany({
      where: publicWhere(now),
      cursor,
      skip: 1,
      take: 1,
      orderBy: postOrder,
      include: postInclude,
    }),
  ]);
  return {
    newerPost: newerRows[0] ? toPublicPost(newerRows[0]) : undefined,
    olderPost: olderRows[0] ? toPublicPost(olderRows[0]) : undefined,
  };
}
