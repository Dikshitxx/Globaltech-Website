import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";

const contactDefaults = {
  email: "",
  phone: "",
  whatsapp: "",
  hours: "",
  address: "",
  mapUrl: "",
  mapEmbed: "",
  instagram: "",
  facebook: "",
  tiktok: "",
  youtube: "",
  formEnabled: true,
  autoReply: false,
  notifyEmail: "",
};

export async function readContactSettings() {
  return { ...contactDefaults };
}

export async function readSmtpSettings() {
  return {
    enabled: false,
    host: "",
    port: "587",
    encryption: "tls",
    username: "",
    password: "",
    clearPassword: false,
    fromName: "",
    fromEmail: "",
    hasPassword: false,
    passwordUnreadable: false,
  };
}

export async function getTestimonialSecuritySetting() {
  return prisma.testimonialSecuritySetting.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });
}

function encryptionKey() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL must be configured before reading testimonial security settings.");
  return createHash("sha256").update(`globaltech-testimonial-settings:${databaseUrl}`).digest();
}

export function encryptRecaptchaSecret(secret) {
  if (!secret) return null;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url")).join(".");
}

export function decryptRecaptchaSecret(value) {
  if (!value) return "";
  const [iv, tag, encrypted] = value.split(".").map((part) => Buffer.from(part, "base64url"));
  if (!iv || !tag || !encrypted) throw new Error("The saved reCAPTCHA secret is invalid.");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

export async function readRecaptchaSettings() {
  const setting = await getTestimonialSecuritySetting();
  let secretUnreadable = false;
  if (setting.recaptchaSecretEncrypted) {
    try {
      decryptRecaptchaSecret(setting.recaptchaSecretEncrypted);
    } catch {
      secretUnreadable = true;
    }
  }
  return {
    captchaEnabled: setting.captchaEnabled,
    honeypotEnabled: setting.honeypotEnabled,
    rateLimitEnabled: setting.rateLimitEnabled,
    emailNotificationsEnabled: setting.emailNotificationsEnabled,
    version: setting.recaptchaVersion,
    siteKey: setting.recaptchaSiteKey,
    secretKey: "",
    minScore: setting.recaptchaMinScore,
    hasSecret: Boolean(setting.recaptchaSecretEncrypted) && !secretUnreadable,
    secretUnreadable,
  };
}
