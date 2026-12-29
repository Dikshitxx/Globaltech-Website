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

export const recaptchaSettingsSchema = z.object({
  captchaEnabled: z.boolean(),
  honeypotEnabled: z.boolean(),
  rateLimitEnabled: z.boolean(),
  emailNotificationsEnabled: z.boolean(),
  version: z.enum(["v2", "v3"]),
  siteKey: optionalText(120),
  secretKey: z.string().max(120),
  minScore: z.preprocess((value) => (value === "" || value == null ? 0.5 : Number(value)), z.number().min(0.1).max(0.9)),
});

export const smtpSettingsSchema = z.object({
  useEnvironment: z.boolean(),
  host: z.string().trim().max(255),
  port: z.coerce.number().int().min(1).max(65535),
  secure: z.boolean(),
  username: z.string().trim().max(255),
  password: z.string().max(512),
  fromAddress: z.string().trim().max(320),
}).superRefine((value, context) => {
  if (value.useEnvironment) return;
  if (!value.host || !/^[A-Za-z0-9.-]+$/.test(value.host)) context.addIssue({ code: "custom", path: ["host"], message: "Enter a valid SMTP host." });
  if (!value.username || /[\r\n]/.test(value.username)) context.addIssue({ code: "custom", path: ["username"], message: "Enter a valid SMTP username." });
  if (!value.fromAddress || /[\r\n]/.test(value.fromAddress) || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value.fromAddress.match(/<([^<>]+)>/)?.[1]?.trim() ?? value.fromAddress)) {
    context.addIssue({ code: "custom", path: ["fromAddress"], message: "Enter a valid sender address." });
  }
  if ((value.port === 465 && !value.secure) || (value.port === 587 && value.secure)) {
    context.addIssue({ code: "custom", path: ["secure"], message: "Use TLS for port 465 and STARTTLS for port 587." });
  }
});

export const smtpTestSchema = z.object({
  to: z.string().trim().min(1, "Enter a test recipient.").max(254).regex(/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/, "Enter a valid email address."),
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
