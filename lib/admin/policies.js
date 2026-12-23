import { z } from "zod";

const int = z.number().int().min(0).max(2147483647);
const id = int.min(1);
const short = z.string().trim().min(1).max(191);
const optional = z.string().trim().max(191).nullish();
const slug = short.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase, hyphen-separated slug");
const local = z
  .string()
  .trim()
  .max(191)
  .regex(/^\/(?!\/)(?!.*(?:\\|[\x00-\x20]|\.\.))[\w/.#?=&%-]*$/, "Choose a local URL starting with /");
const image = z.union([local, z.literal("")]).nullish();
const gallery = z.array(z.object({ url: local, alt: short })).max(12);

const schemas = {
  products: z.object({
    name: short,
    slug,
    categoryId: id,
    description: z.string().trim().min(1).max(16000),
    details: z.string().max(100000).nullish(),
    status: z.enum(["ACTIVE", "DRAFT", "ARCHIVED"]),
    seoTitle: optional,
    seoDescription: optional,
    updatedAt: z.string().datetime({ offset: true }).optional(),
    images: gallery,
  }),
  categories: z.object({
    name: short,
    slug,
    code: z.string().trim().toUpperCase().max(32).nullish(),
    description: z.string().trim().max(8000).nullish(),
    image,
    banner: image,
    parentId: id.nullish(),
    position: int,
    visible: z.boolean(),
  }),
  banners: z.object({
    title: short,
    subtitle: optional,
    image,
    href: local,
    position: int,
    visible: z.boolean(),
  }),
};

/** Reuse the same input validation in admin forms and APIs. */
export function adminPolicy(resource) {
  const schema = schemas[resource];
  if (!schema) throw new Error(`Unknown admin resource: ${resource}`);
  return {
    validate(input) {
      const result = schema.safeParse(input);
      if (result.success) return { valid: true, errors: {} };
      const errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join(".") || "_form";
        (errors[key] ||= []).push(`${key === "_form" ? "Form" : key}: ${issue.message}`);
      }
      return { valid: false, errors };
    },
  };
}

/** Return whitelisted, normalized data only. Call after adminPolicy.validate. */
export function adminData(resource, input) {
  const schema = schemas[resource];
  if (!schema) throw new Error(`Unknown admin resource: ${resource}`);
  return schema.parse(input);
}

export const resources = ["products", "categories", "banners"];
const queryInt = z.coerce.number().int().positive().max(2147483647);
export const listQuery = z
  .object({
    q: z.string().trim().max(120).default(""),
    page: queryInt.max(100000).default(1),
    pageSize: queryInt.max(100).default(20),
    sort: z.string().max(40).optional(),
    dir: z.enum(["asc", "desc"]).default("desc"),
    status: z.enum(["ACTIVE", "DRAFT", "ARCHIVED"]).optional(),
    categoryId: queryInt.optional(),
    sectionId: queryInt.optional(),
    visible: z.enum(["1", "0"]).optional(),
  })
  .strict();
export const idSchema = queryInt;
