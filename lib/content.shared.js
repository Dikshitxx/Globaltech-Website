import { z } from "zod";

const title = z.string().trim().min(1, "Enter a title.").max(160);
const slug = z
  .string()
  .trim()
  .min(1, "Enter a URL slug.")
  .max(180)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens.");
const content = z.string().max(100000);
const blogContent = z.string().max(16000);
const nullableText = (max) => z.string().trim().max(max).nullish();
const seoFields = {
  metaTitle: nullableText(70),
  metaDescription: nullableText(170),
  metaKeywords: nullableText(255),
  ogImage: nullableText(512),
};
const position = z.coerce.number().int().min(0).max(100000).optional();

const reservedPageSlugs = new Set([
  "about", "account", "admin", "api", "blogs", "clients", "contact", "faq", "login", "newsletter",
  "privacy-policy", "products", "register", "request-demo", "services", "team", "terms-of-service", "testimonials",
]);

export const pageSchema = z.object({
  title: title.max(120),
  slug: slug.max(120),
  content,
  published: z.boolean(),
  showInFooter: z.boolean(),
  position,
  ...seoFields,
}).superRefine((value, context) => {
  if (reservedPageSlugs.has(value.slug)) {
    context.addIssue({ code: "custom", path: ["slug"], message: "This address is already used by a website route." });
  }
});

export const systemPageSchema = z.object({
  title: title.max(120),
  content,
  published: z.boolean(),
  showInFooter: z.boolean(),
  position,
  ...seoFields,
});

export const blogPostSchema = z.object({
  title,
  slug,
  excerpt: nullableText(300),
  content: blogContent,
  featuredImage: nullableText(512),
  featuredImageAlt: nullableText(255),
  featured: z.boolean().default(false),
  published: z.boolean(),
  publishedAt: z.string().datetime({ offset: true }).nullable(),
  categoryId: z.number().int().positive().nullable(),
  tags: z.array(z.string().trim().min(1).max(60)).max(40),
  ...seoFields,
});

export const blogCategorySchema = z.object({
  name: z.string().trim().min(1, "Enter a category name.").max(80),
  slug: slug.max(100),
  description: nullableText(300),
  position,
});

export const blogTagSchema = z.object({
  name: z.string().trim().min(1, "Enter a tag name.").max(60),
  slug: slug.max(80),
});

export const faqSchema = z.object({
  question: z.string().trim().min(1, "Enter a question.").max(300),
  answer: content,
  category: z.string().trim().min(1, "Choose a category.").max(80),
  featured: z.boolean().default(false),
  published: z.boolean(),
});

const homeSectionKeys = ["clients", "about", "products", "services", "blog", "testimonials", "faq"];
export const homeLayoutSchema = z.object({
  items: z.array(z.object({ key: z.string().refine((key) => homeSectionKeys.includes(key)), visible: z.boolean() })).length(homeSectionKeys.length),
}).superRefine(({ items }, context) => {
  if (new Set(items.map((item) => item.key)).size !== homeSectionKeys.length) {
    context.addIssue({ code: "custom", path: ["items"], message: "Include every supported homepage section exactly once." });
  }
});
