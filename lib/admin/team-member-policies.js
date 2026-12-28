import { z } from "zod";

const requiredText = (max) => z.string().trim().min(1).max(max);
const localImage = z.string().trim().max(512).regex(/^\/(?!\/)[^\\\s\x00-\x1f]+$/, "Choose an image stored on this website.");
const optionalImage = z.union([z.literal(""), localImage]).default("");
const optionalEmail = z.union([
  z.literal(""),
  z.string().trim().max(254).email().transform((email) => email.toLowerCase()),
]).default("");
const optionalLinkedIn = z.union([
  z.literal(""),
  z.string().trim().max(512).url().refine((url) => url.startsWith("https://"), "Use an HTTPS URL."),
]).default("");
const optionalWhatsApp = z.union([
  z.literal(""),
  z.string().trim().regex(/^\d{8,15}$/, "Enter 8–15 digits, including the country code."),
]).default("");

export const TEAM_DEPARTMENTS = [
  "Leadership & Management",
  "Research & Development",
  "IT & Technical Support",
  "Administration & Billing",
  "Digital Marketing",
];

export const teamMemberBody = z.object({
  name: requiredText(191),
  position: requiredText(191),
  department: z.enum(TEAM_DEPARTMENTS),
  departmentOrder: z.preprocess(
    (value) => value === "" || value == null ? undefined : Number(value),
    z.number().int().min(0).max(2147483647).optional(),
  ),
  image: optionalImage,
  bio: z.string().trim().max(5000).default(""),
  email: optionalEmail,
  linkedInUrl: optionalLinkedIn,
  whatsapp: optionalWhatsApp,
  displayOrder: z.coerce.number().int().min(0).max(2147483647).default(0),
  isCeo: z.boolean().optional(),
  published: z.boolean().optional(),
}).strict();

export const teamMemberListQuery = z.object({
  q: z.string().trim().max(120).default(""),
  status: z.enum(["all", "published", "unpublished"]).default("all"),
}).strict();

export const teamMemberPublishBody = z.object({ published: z.boolean() }).strict();
export const teamMemberIdSchema = z.coerce.number().int().positive().max(2147483647);
