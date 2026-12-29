import { prisma } from "@/lib/prisma";
import { BLOG_LISTING_PATH } from "@/lib/blog-routes";

const SYSTEM_PAGES = [
  { kind: "BLOG", slug: "blog", title: "Blog" },
  { kind: "CONTACT", slug: "contact", title: "Contact" },
  { kind: "FAQ", slug: "faq", title: "FAQs" },
];

export const pageHref = (page) => {
  if (page?.kind === "BLOG") return BLOG_LISTING_PATH;
  if (page?.kind === "CONTACT") return "/contact";
  if (page?.kind === "FAQ") return "/faq";
  return page?.slug ? `/${page.slug}` : "/";
};

export function plainText(value, maxLength = Infinity) {
  const text = String(value ?? "")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
  return Number.isFinite(maxLength) && maxLength >= 0 ? text.slice(0, maxLength) : text;
}

/** Ensure built-in page rows exist when the generated client includes the content-page model. */
export async function ensureSystemPages() {
  const model = prisma.contentPage;
  if (!model || typeof model.findFirst !== "function" || typeof model.create !== "function") return;
  for (const page of SYSTEM_PAGES) {
    const existing = await model.findFirst({ where: { kind: page.kind }, select: { id: true } });
    if (!existing) await model.create({ data: { ...page, content: "", published: true, showInFooter: false, position: 0 } });
  }
}
