import "server-only";
import { prisma } from "@/lib/prisma";
import { decryptRecaptchaWithFallback, decryptRecaptchaWithKey, encryptRecaptchaWithKey, recaptchaKeyFromSecret } from "@/lib/recaptcha-crypto";

const contactDefaults = {
  email: "info@globaltech.com.np",
  phone: "+977-1-4434011",
  whatsapp: "+9779802069643",
  hours: "Sunday to Friday, 10 AM to 6 PM",
  address: "Teku, Kathmandu, Nepal",
  mapUrl: "https://www.google.com/maps/dir/?api=1&destination=27.6975665%2C85.304631",
  mapEmbed: "",
  instagram: "https://www.instagram.com/globaltech.nepal/",
  facebook: "https://www.facebook.com/globaltechnepal/",
  tiktok: "https://www.tiktok.com/@globaltechoms?_r=1",
  youtube: "https://www.youtube.com/@omsaccounting",
  formEnabled: true,
  autoReply: true,
  notifyEmail: process.env.CONTACT_NOTIFICATION_EMAIL?.trim() ?? "",
};

const contactKeys = Object.keys(contactDefaults);

/** @returns {Promise<typeof contactDefaults>} */
export async function readContactSettings(db = prisma) {
  const row = await db.siteSettings.findUnique({ where: { id: 1 } });
  if (!row) return { ...contactDefaults };
  return Object.fromEntries(contactKeys.map((key) => [key, key === "notifyEmail" && row[key] === null ? (process.env.CONTACT_NOTIFICATION_EMAIL?.trim() ?? "") : row[key]]));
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

const smtpEncryptionKey = () => {
  const secret = process.env.RECAPTCHA_ENCRYPTION_KEY;
  if (!secret) throw new Error("RECAPTCHA_ENCRYPTION_KEY must be configured before saving an SMTP password.");
  return recaptchaKeyFromSecret(secret);
};

export function encryptSmtpPassword(password) {
  if (!password) return null;
  return encryptRecaptchaWithKey(password, smtpEncryptionKey());
}

export function decryptSmtpPassword(value) {
  if (!value) return "";
  return decryptRecaptchaWithKey(value, smtpEncryptionKey());
}

const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
function validSender(value) {
  if (typeof value !== "string" || /[\r\n]/.test(value)) return false;
  const address = value.match(/<([^<>]+)>/)?.[1]?.trim() ?? value.trim();
  return emailPattern.test(address);
}

function validSmtpConfig({ host, port, secure, username, password, fromAddress }) {
  return Boolean(
    typeof host === "string" && host.trim() && !/[\s\r\n/\\]/.test(host) &&
    Number.isInteger(Number(port)) && Number(port) >= 1 && Number(port) <= 65535 &&
    typeof secure === "boolean" &&
    typeof username === "string" && username.trim() && !/[\r\n]/.test(username) &&
    typeof password === "string" && password.length > 0 &&
    validSender(fromAddress) &&
    !(Number(port) === 465 && !secure) && !(Number(port) === 587 && secure),
  );
}

/** @typedef {{ status: "ready", source: "database" | "environment", config: { host: string, port: number, secure: boolean, username: string, password: string, fromAddress: string } } | { status: "not-configured" | "invalid-config" }} EffectiveSmtpConfig */

/** @returns {EffectiveSmtpConfig} */
function environmentSmtpConfig() {
  const raw = {
    host: process.env.SMTP_HOST?.trim() ?? "",
    port: process.env.SMTP_PORT?.trim() ?? "",
    secure: process.env.SMTP_SECURE?.trim().toLowerCase() ?? "",
    username: process.env.SMTP_USER?.trim() ?? "",
    password: process.env.SMTP_PASS ?? "",
    fromAddress: process.env.MAIL_FROM?.trim() ?? "",
  };
  if (Object.values(raw).every((value) => value === "")) return { status: "not-configured" };
  const config = { ...raw, port: Number(raw.port), secure: raw.secure === "true" };
  if (!/^[A-Za-z0-9.-]+$/.test(raw.host) || !/^\d{1,5}$/.test(raw.port) || !["true", "false"].includes(raw.secure) || !validSmtpConfig(config)) {
    return { status: "invalid-config" };
  }
  return { status: "ready", source: "environment", config };
}

/** Effective mail configuration, with a saved database configuration taking precedence over env. */
/** @param {any} [db] @returns {Promise<EffectiveSmtpConfig>} */
export async function getEffectiveSmtpConfig(db = prisma) {
  const row = await db.smtpSettings.findUnique({ where: { id: 1 } });
  if (!row?.enabled) return environmentSmtpConfig();
  try {
    const config = {
      host: row.host,
      port: row.port,
      secure: row.secure,
      username: row.username,
      password: decryptSmtpPassword(row.passwordEncrypted),
      fromAddress: row.fromAddress,
    };
    return validSmtpConfig(config) ? { status: "ready", source: "database", config } : { status: "invalid-config" };
  } catch {
    return { status: "invalid-config" };
  }
}

/** Return display-safe fields only. Neither database nor environment password is returned. */
/** @param {any} [db] @returns {Promise<{enabled: boolean, useEnvironment: boolean, host: string, port: number, secure: boolean, username: string, fromAddress: string, hasPassword: boolean, source: string, configStatus: EffectiveSmtpConfig["status"]}>} */
export async function readSmtpSettings(db = prisma) {
  const [row, effective] = await Promise.all([
    db.smtpSettings.findUnique({ where: { id: 1 } }),
    getEffectiveSmtpConfig(db),
  ]);
  if (row?.enabled) {
    return {
      enabled: true,
      useEnvironment: false,
      host: row.host,
      port: row.port,
      secure: row.secure,
      username: row.username,
      fromAddress: row.fromAddress,
      hasPassword: Boolean(row.passwordEncrypted),
      source: "database",
      configStatus: effective.status,
    };
  }
  const config = effective.status === "ready" ? effective.config : null;
  return {
    enabled: false,
    useEnvironment: true,
    host: config?.host ?? "",
    port: config?.port ?? 587,
    secure: config?.secure ?? false,
    username: config?.username ?? "",
    fromAddress: config?.fromAddress ?? "",
    hasPassword: Boolean(config?.password),
    source: config ? "environment" : effective.status === "invalid-config" ? "environment-invalid" : "unconfigured",
    configStatus: effective.status,
  };
}

export { validSmtpConfig };
