import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/** Hash a dedicated environment secret into the 32-byte AES key. */
export function recaptchaKeyFromSecret(secret) {
  if (typeof secret !== "string" || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("RECAPTCHA_ENCRYPTION_KEY must contain at least 32 bytes.");
  }
  return createHash("sha256").update(`globaltech-recaptcha-encryption:v1:${secret}`).digest();
}

/** Preserve the key derivation used by previously stored ciphertexts. */
export function legacyRecaptchaKey(databaseUrl) {
  if (typeof databaseUrl !== "string" || !databaseUrl) {
    throw new Error("DATABASE_URL is required to decrypt a legacy reCAPTCHA secret.");
  }
  return createHash("sha256").update(`globaltech-testimonial-settings:${databaseUrl}`).digest();
}

/** Ciphertext stays in the existing iv.tag.ciphertext base64url format. */
export function encryptRecaptchaWithKey(secret, key) {
  if (!secret) return null;
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url")).join(".");
}

export function decryptRecaptchaWithKey(value, key) {
  if (!value) return "";
  const parts = value.split(".");
  if (parts.length !== 3 || parts.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))) {
    throw new Error("The saved reCAPTCHA secret is invalid.");
  }
  const [iv, tag, encrypted] = parts.map((part) => Buffer.from(part, "base64url"));
  if (iv.length !== 12 || tag.length !== 16 || encrypted.length === 0) {
    throw new Error("The saved reCAPTCHA secret is invalid.");
  }
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

/** Read new-key ciphertext first, then fall back to values encrypted by the old database URL key. */
export function decryptRecaptchaWithFallback(value, { encryptionSecret, databaseUrl }) {
  if (encryptionSecret) {
    try {
      return decryptRecaptchaWithKey(value, recaptchaKeyFromSecret(encryptionSecret));
    } catch {
      // A legacy value must remain readable until the site owner re-enters it under the new key.
    }
  }
  return decryptRecaptchaWithKey(value, legacyRecaptchaKey(databaseUrl));
}
