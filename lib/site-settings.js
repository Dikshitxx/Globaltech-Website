import "server-only";
import { prisma } from "@/lib/prisma";
import { decryptRecaptchaWithFallback, encryptRecaptchaWithKey, recaptchaKeyFromSecret } from "@/lib/recaptcha-crypto";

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

export async function getTestimonialSecuritySetting() {
  return prisma.testimonialSecuritySetting.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });
}

export function encryptRecaptchaSecret(secret) {
  if (!secret) return null;
  const configuredKey = process.env.RECAPTCHA_ENCRYPTION_KEY;
  if (!configuredKey) throw new Error("RECAPTCHA_ENCRYPTION_KEY must be configured before saving a reCAPTCHA secret.");
  return encryptRecaptchaWithKey(secret, recaptchaKeyFromSecret(configuredKey));
}

export function decryptRecaptchaSecret(value) {
  if (!value) return "";
  return decryptRecaptchaWithFallback(value, {
    encryptionSecret: process.env.RECAPTCHA_ENCRYPTION_KEY,
    databaseUrl: process.env.DATABASE_URL,
  });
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
