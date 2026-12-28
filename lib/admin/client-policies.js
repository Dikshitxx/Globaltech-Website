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
  avatarUrl: optionalImage,
  clientType: z.string().trim().max(80).optional(),
  city: z.string().trim().max(120).optional(),
  latitude: z.preprocess((value) => value === "" || value == null ? undefined : Number(value), z.number().min(-90).max(90).optional()),
  longitude: z.preprocess((value) => value === "" || value == null ? undefined : Number(value), z.number().min(-180).max(180).optional()),
  active: z.boolean().optional(),
  featured: z.boolean().optional(),
  sample: z.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0).max(2147483647).default(0),
  expectedVersion: z.coerce.number().int().min(0).max(2147483647).optional(),
}).strict();

export const publicTestimonialBody = z.object({
  quote: z.string().trim().min(10, "Enter at least 10 characters.").max(5000, "Use no more than 5,000 characters."),
  clientName: z.string().trim().min(1, "Enter your name.").max(191, "Use no more than 191 characters."),
  email: z.union([z.literal(""), z.string().trim().max(254).email().transform((email) => email.toLowerCase())]).optional().default(""),
  company: z.string().trim().min(1, "Enter your company or organization.").max(191, "Use no more than 191 characters."),
  position: z.string().trim().max(191, "Use no more than 191 characters.").optional().default(""),
  companyLogo: z.union([z.literal(""), z.string().trim().max(512).regex(/^\/media\/[0-9a-f-]{36}\.webp$/i)]).default(""),
  avatarUrl: z.union([z.literal(""), z.string().trim().max(512).regex(/^\/media\/[0-9a-f-]{36}\.webp$/i)]).default(""),
  originTag: z.union([z.literal(""), z.string().trim().min(1).max(191).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)]).optional().default(""),
  website: z.string().trim().max(500).optional().default(""),
  captchaToken: z.string().trim().max(4096).optional().default(""),
  consent: z.literal(true),
});

const expectedTestimonialVersion = z.number().int().min(0).max(2147483647);
export const testimonialModerationBody = z.discriminatedUnion("action", [
  z.object({ action: z.literal("approve"), expectedVersion: expectedTestimonialVersion, active: z.boolean() }).strict(),
  z.object({ action: z.literal("reject"), expectedVersion: expectedTestimonialVersion }).strict(),
  z.object({ action: z.literal("active"), expectedVersion: expectedTestimonialVersion, active: z.boolean() }).strict(),
  z.object({ action: z.literal("featured"), expectedVersion: expectedTestimonialVersion, featured: z.boolean() }).strict(),
  z.object({
    action: z.literal("edit"),
    expectedVersion: expectedTestimonialVersion,
    clientName: name,
    position: z.string().trim().max(191),
    company: z.string().trim().max(191),
    quote: z.string().trim().min(1).max(5000),
    companyLogo: optionalImage,
    avatarUrl: optionalImage,
  }).strict(),
]);

export const testimonialListQuery = z.object({
  q: z.string().trim().max(120).default(""),
  status: z.enum(["all", "PENDING", "APPROVED", "REJECTED", "active", "inactive"]).default("all"),
  page: z.coerce.number().int().min(1).max(100000).default(1),
}).strict();

export const testimonialIdSchema = z.coerce.number().int().positive().max(2147483647);
