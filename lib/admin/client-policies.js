import { z } from "zod";

const name = z.string().trim().min(1).max(191);
const image = z.string().trim().max(512).refine(
  (value) => (value.startsWith("/") && !value.startsWith("//") && !/[\\\s\x00-\x1f]/.test(value)) || /^https:\/\//i.test(value),
  "Choose a local image or HTTPS image URL",
);
const optionalImage = z.union([z.literal(""), image]).default("");

export const clientBody = z.object({
  name,
  logo: image,
  logoAlt: z.string().trim().max(255).default(""),
  position: z.coerce.number().int().min(0).max(2147483647).default(0),
  active: z.boolean().optional(),
  featured: z.boolean().default(false),
  onClientsPage: z.boolean().default(true),
}).strict();

export const clientListQuery = z.object({
  q: z.string().trim().max(120).default(""),
  status: z.enum(["all", "active", "inactive"]).default("all"),
}).strict();

export const clientIdSchema = z.coerce.number().int().positive().max(2147483647);

export const testimonialBody = z.object({
  quote: z.string().trim().min(1).max(5000),
  clientName: name,
  position: z.string().trim().max(191).default(""),
  company: z.string().trim().max(191).default(""),
  companyLogo: optionalImage,
  clientType: z.string().trim().min(1).max(80),
  city: z.string().trim().min(1).max(120),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  active: z.boolean().optional(),
  featured: z.boolean().default(false),
  sample: z.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0).max(2147483647).default(0),
}).strict();

export const testimonialListQuery = z.object({
  q: z.string().trim().max(120).default(""),
  status: z.enum(["all", "active", "inactive"]).default("all"),
}).strict();

export const testimonialIdSchema = z.coerce.number().int().positive().max(2147483647);
