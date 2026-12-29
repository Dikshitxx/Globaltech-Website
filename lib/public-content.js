import "server-only";

import { prisma } from "@/lib/prisma";
import { plainText } from "@/lib/content";
import { cleanRichText } from "@/lib/rich-text";

/** @typedef {{ id: string, category: string, question: string, answer: string, answerHtml: string, featured: boolean }} PublicFaq */

/** Public FAQ data always comes from published database rows and safe editor HTML. */
/** @param {{ featuredOnly?: boolean, take?: number }} [options] @returns {Promise<PublicFaq[]>} */
export async function getPublicFaqs({ featuredOnly = false, take } = {}) {
  const rows = await prisma.faq.findMany({
    where: { published: true, ...(featuredOnly ? { featured: true } : {}) },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    ...(take ? { take } : {}),
  });
  return rows.map((row) => ({
    id: String(row.id),
    category: row.category,
    question: row.question,
    answer: plainText(row.answer),
    answerHtml: cleanRichText(row.answer),
    featured: row.featured,
  }));
}

export async function getPublishedCmsPage(kind) {
  const page = await prisma.contentPage.findFirst({ where: { kind, published: true } });
  if (!page) return null;
  return { ...page, contentHtml: cleanRichText(page.content) };
}

export async function getPublishedCustomPage(slug) {
  const page = await prisma.contentPage.findFirst({ where: { slug, kind: "CUSTOM", published: true } });
  if (!page) return null;
  return { ...page, contentHtml: cleanRichText(page.content) };
}

/** @returns {Promise<Array<{ kind: string, title: string, slug: string, position: number }>>} */
export async function getFooterCmsPages() {
  return prisma.contentPage.findMany({
    where: { published: true, showInFooter: true },
    select: { kind: true, title: true, slug: true, position: true },
    orderBy: [{ position: "asc" }, { id: "asc" }],
  });
}
