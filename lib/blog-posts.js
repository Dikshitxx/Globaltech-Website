import { prisma } from "@/lib/prisma";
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

/** @returns {Promise<import("@/lib/blog-posts.shared").BlogPost[]>} */
export async function getPublicBlogPosts(now = new Date()) {
  const rows = await prisma.blogPost.findMany({
    where: publicWhere(now),
    include: postInclude,
    orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
  });
  return rows.map(toPublicPost);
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
  const posts = await getPublicBlogPosts(now);
  const categories = new Set([post.category.toLocaleLowerCase()]);
  const tags = new Set(post.tags.map((tag) => tag.toLocaleLowerCase()));
  return posts
    .filter((candidate) => candidate.slug !== post.slug)
    .map((candidate) => ({
      post: candidate,
      relevance:
        Number(categories.has(candidate.category.toLocaleLowerCase())) * 2 +
        candidate.tags.filter((tag) => tags.has(tag.toLocaleLowerCase())).length,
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
  const posts = await getPublicBlogPosts(now);
  const currentIndex = posts.findIndex((candidate) => candidate.slug === post.slug);
  return {
    newerPost: currentIndex > 0 ? posts[currentIndex - 1] : undefined,
    olderPost: posts[currentIndex + 1],
  };
}
