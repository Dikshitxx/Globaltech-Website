import { z } from "zod";

const id = z.coerce.number().int().positive().max(2147483647);
const position = z.coerce.number().int().min(0).max(2147483647);
const text = (max) => z.string().trim().min(1).max(max);
const textList = z.array(text(5000)).max(100);
const slug = text(191).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase, hyphen-separated slug");
const imageSrc = z
  .string()
  .trim()
  .max(512)
  .refine(
    (value) =>
      (value.startsWith("/") && !value.startsWith("//") && !/[\\\s\x00-\x1f]/.test(value)) ||
      /^https:\/\//i.test(value),
    "Choose a local image or HTTPS image URL",
  );

const feature = z.object({
  title: text(191),
  description: text(10000),
  details: textList,
}).strict();

const image = z.object({
  src: imageSrc,
  alt: z.string().trim().max(255),
  width: z.coerce.number().int().positive().max(10000),
  height: z.coerce.number().int().positive().max(10000),
}).strict();

export const productBody = z.object({
  name: text(191),
  slug,
  categoryId: id,
  tagline: text(255),
  shortDescription: text(10000),
  description: text(100000),
  heroTitle: text(255),
  heroDescription: text(100000),
  features: z.array(feature).max(100),
  benefits: textList,
  useCases: textList,
  idealFor: textList,
  highlights: textList,
  integrations: textList,
  keywords: textList,
  images: z.object({ hero: image, card: image }).strict(),
  relatedProductIds: z.array(id).max(100),
  featured: z.boolean(),
  published: z.boolean().optional(),
  position,
  seoTitle: text(255),
  seoDescription: text(10000),
}).strict();

export const productListQuery = z.object({
  q: z.string().trim().max(120).default(""),
  status: z.enum(["all", "published", "draft"]).default("all"),
  categoryId: id.optional(),
}).strict();

export const productIdSchema = id;
