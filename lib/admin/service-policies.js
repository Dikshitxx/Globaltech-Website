import { z } from "zod";

const short = z.string().trim().min(1).max(191);
const slug = short.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase, hyphen-separated slug");
const long = z.string().trim().max(100000);
const lineList = z.array(z.string().trim().min(1).max(500)).max(100);
const imageUrl = z
  .string()
  .trim()
  .max(512)
  .refine((value) => value.startsWith("/") && !value.startsWith("//") && !/[\\\s\x00-\x1f]/.test(value) || /^https:\/\//i.test(value), "Choose a local image or HTTPS image URL");

export const serviceBody = z.object({
  title: short,
  slug,
  categoryId: z.coerce.number().int().positive().max(2147483647),
  tagline: z.string().trim().max(255).nullish(),
  description: z.string().trim().min(1).max(16000),
  homeDescription: long.nullish(),
  homeImageAlt: z.string().trim().max(255).nullish(),
  fullDescription: long.nullish(),
  heroHeading: z.string().trim().max(191).nullish(),
  heroDescription: long.nullish(),
  image: imageUrl,
  imageAlt: z.string().trim().max(255).default(""),
  chips: lineList.default([]),
  features: lineList.default([]),
  benefits: lineList.default([]),
  useCases: lineList.default([]),
  idealFor: lineList.default([]),
  highlights: lineList.default([]),
  images: z.array(z.object({ url: imageUrl, alt: z.string().trim().max(255).default("") }).strict()).max(30).default([]),
  seoTitle: z.string().trim().max(191).nullish(),
  seoDescription: z.string().trim().max(320).nullish(),
  published: z.boolean().optional(),
  featured: z.boolean().default(false),
  position: z.coerce.number().int().min(0).max(2147483647).default(0),
  homeIcon: z.enum(["managed-it", "software-development", "cybersecurity", "cloud", "data-analytics", "custom-software", "default"]).default("default"),
  homeCardWide: z.boolean().default(false),
  navIcon: z.enum(["company", "team", "service", "cloud", "product", "resource"]).default("service"),
  relatedServiceIds: z.array(z.coerce.number().int().positive().max(2147483647)).max(100).default([]),
}).strict();

export const serviceCategoryBody = z.object({
  name: short,
  slug,
  description: z.string().trim().max(8000).nullish(),
  position: z.coerce.number().int().min(0).max(2147483647).default(0),
}).strict();

export const serviceListQuery = z.object({
  q: z.string().trim().max(120).default(""),
  status: z.enum(["all", "published", "draft"]).default("all"),
}).strict();

export const serviceIdSchema = z.coerce.number().int().positive().max(2147483647);
