import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/api";

export function clientIp(request) {
  // Configure only the single-IP header overwritten by the confirmed hosting proxy.
  const trustedHeader = process.env.TRUSTED_CLIENT_IP_HEADER?.trim().toLowerCase();
  if (trustedHeader && /^[a-z0-9-]+$/.test(trustedHeader)) {
    const forwardedIp = request.headers.get(trustedHeader)?.trim();
    if (forwardedIp && isIP(forwardedIp)) return forwardedIp;
  }

  const directIp = typeof request.ip === "string" ? request.ip.trim() : "";
  return directIp && isIP(directIp) ? directIp : "unknown";
}

export function rateLimitKey(value) {
  return createHash("sha256").update(String(value)).digest("hex");
}

export const ADMIN_IMAGE_UPLOAD_LIMIT = 30;
export const ADMIN_IMAGE_UPLOAD_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_CLEANUP_INTERVAL_MS = 15 * 60 * 1000;
let lastRateLimitCleanup = 0;
let rateLimitCleanupPromise;

/** Admin image uploads are counted against the authenticated user, independent of client IP headers. */
export function enforceAdminImageUploadLimit(userId, rateLimit = prisma.rateLimit) {
  if (!Number.isSafeInteger(userId) || userId < 1) throw new HttpError(401, "Sign in to continue.");
  return enforceRateLimit(
    rateLimitKey(`admin-image-upload:${userId}`),
    ADMIN_IMAGE_UPLOAD_LIMIT,
    ADMIN_IMAGE_UPLOAD_WINDOW_MS,
    rateLimit,
  );
}

export async function enforceRateLimit(key, limit, windowMs, rateLimit = prisma.rateLimit) {
  const now = new Date();
  if (now.getTime() - lastRateLimitCleanup >= RATE_LIMIT_CLEANUP_INTERVAL_MS) {
    if (!rateLimitCleanupPromise) {
      lastRateLimitCleanup = now.getTime();
      rateLimitCleanupPromise = rateLimit.deleteMany({ where: { expiresAt: { lte: now } } })
        .catch((error) => {
          lastRateLimitCleanup = 0;
          throw error;
        })
        .finally(() => { rateLimitCleanupPromise = undefined; });
    }
    await rateLimitCleanupPromise;
  }
  const expiresAt = new Date(now.getTime() + windowMs);
  const current = await rateLimit.upsert({
    where: { key },
    create: { key, count: 0, expiresAt },
    update: {},
    select: { expiresAt: true },
  });

  if (current.expiresAt <= now) {
    const reset = await rateLimit.updateMany({
      where: { key, expiresAt: current.expiresAt },
      data: { count: 1, expiresAt },
    });
    if (reset.count === 0) throw new HttpError(429, "Too many attempts. Try again shortly.");
    return;
  }

  const update = await rateLimit.updateMany({
    where: { key, expiresAt: current.expiresAt, count: { lt: limit } },
    data: { count: { increment: 1 } },
  });
  if (update.count === 0) throw new HttpError(429, "Too many attempts. Try again later.");
}
