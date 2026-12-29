export type BlogAuthor = {
  name: string;
  role?: string;
  image?: string;
  imageAlt?: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  category: string;
  tags: string[];
  publishedAt: string;
  updatedAt?: string;
  author?: BlogAuthor;
  cover: { src: string; alt: string };
  featured?: boolean;
  readingTimeMinutes?: number;
  content: string;
};

export function formatBlogDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function getReadingTime(post: Pick<BlogPost, "content" | "readingTimeMinutes">) {
  if (post.readingTimeMinutes) return post.readingTimeMinutes;
  const words = post.content
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:nbsp|#160);/gi, " ")
    .replace(/&#\d+;|&#x[\da-f]+;|&[a-z]+;/gi, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

export function getArticleHeadings(content: string) {
  const usedIds = new Map<string, number>();
  const headings: { id: string; text: string; level: 2 | 3; blockIndex: number }[] = [];
  const pattern = /<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  let match: RegExpExecArray | null;
  let blockIndex = 0;

  while ((match = pattern.exec(content))) {
    const text = match[2]
      .replace(/<[^>]*>/g, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/\s+/g, " ")
      .trim();
    const baseId = text
      .toLocaleLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "section";
    const duplicateCount = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, duplicateCount + 1);
    headings.push({
      id: duplicateCount ? `${baseId}-${duplicateCount + 1}` : baseId,
      text,
      level: Number(match[1]) as 2 | 3,
      blockIndex,
    });
    blockIndex += 1;
  }
  return headings;
}

export function getBlogCategories(posts: BlogPost[]) {
  return [...new Set(posts.map((post) => post.category))].sort((a, b) => a.localeCompare(b));
}

export function getFeaturedBlogPost(posts: BlogPost[]) {
  return posts.find((post) => post.featured) ?? posts[0];
}
