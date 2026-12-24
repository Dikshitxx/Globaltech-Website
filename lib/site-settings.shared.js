import { z } from "zod";

const optionalText = (max) => z.string().trim().max(max);
const email = (max = 254) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), "Enter a valid email address.");
const httpUrl = (max = 300) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((value) => !value || /^https?:\/\//i.test(value), "Enter a valid http or https URL.");

export function zodErrors(error) {
  if (!error?.issues) return {};
  return error.issues.reduce((errors, issue) => {
    const key = issue.path.join(".") || "_form";
    (errors[key] ||= []).push(issue.message);
    return errors;
  }, {});
}

export const SMTP_ENCRYPTIONS = ["none", "tls", "ssl"];

export const RECAPTCHA_FORMS = [
  ["contact", "Contact form"],
  ["demo", "Demo request form"],
  ["review", "Review form"],
];

export const contactSettingsSchema = z.object({
  email: email(),
  phone: optionalText(40),
  whatsapp: optionalText(40),
  hours: optionalText(200),
  address: optionalText(300),
  mapUrl: httpUrl(),
  mapEmbed: optionalText(4000),
  instagram: httpUrl(),
  facebook: httpUrl(),
  tiktok: httpUrl(),
  youtube: httpUrl(),
  formEnabled: z.boolean(),
  autoReply: z.boolean(),
  notifyEmail: email(),
});

export const smtpSettingsSchema = z.object({
  enabled: z.boolean(),
  host: optionalText(190),
  port: z.string().trim().regex(/^\d{1,5}$/, "Enter a valid port number.").refine((value) => Number(value) >= 1 && Number(value) <= 65535, "Port must be between 1 and 65535."),
  encryption: z.enum(SMTP_ENCRYPTIONS),
  username: optionalText(190),
  password: z.string().max(500),
  clearPassword: z.boolean(),
  fromName: optionalText(80),
  fromEmail: email(),
});

export const recaptchaSettingsSchema = z.object({
  enabled: z.boolean(),
  version: z.enum(["v2", "v3"]),
  siteKey: optionalText(120),
  secretKey: z.string().max(120),
  minScore: z.preprocess((value) => (value === "" || value == null ? 0.5 : Number(value)), z.number().min(0.1).max(0.9)),
  forms: z.object({
    contact: z.boolean(),
    demo: z.boolean(),
    review: z.boolean(),
  }),
});

/** Extract an embeddable Google Maps URL from the iframe markup pasted in Admin. */
export function mapEmbedSrc(markup) {
  if (typeof markup !== "string") return "";
  const source = markup.match(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
  if (!source) return "";
  try {
    const url = new URL(source);
    return url.protocol === "https:" && /(^|\.)google\.[a-z.]+$/i.test(url.hostname) && url.pathname.startsWith("/maps/embed") ? url.toString() : "";
  } catch {
    return "";
  }
}
