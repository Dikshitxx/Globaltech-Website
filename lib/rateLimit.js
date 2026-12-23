import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/api";

export function clientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const candidate = request.headers.get("x-real-ip") || forwarded?.split(",")[0] || "unknown";
  return candidate.trim().slice(0, 64) || "unknown";
}

export function rateLimitKey(value) {
  return createHash("sha256").update(String(value)).digest("hex");
}

export async function enforceRateLimit(key, limit, windowMs) {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowMs);
  const current = await prisma.rateLimit.upsert({
    where: { key },
    create: { key, count: 0, expiresAt },
    update: {},
    select: { expiresAt: true },
  });

  if (current.expiresAt <= now) {
    const reset = await prisma.rateLimit.updateMany({
      where: { key, expiresAt: current.expiresAt },
      data: { count: 1, expiresAt },
    });
    if (reset.count === 0) throw new HttpError(429, "Too many attempts. Try again shortly.");
    return;
  }

  const update = await prisma.rateLimit.updateMany({
    where: { key, expiresAt: current.expiresAt, count: { lt: limit } },
    data: { count: { increment: 1 } },
  });
  if (update.count === 0) throw new HttpError(429, "Too many attempts. Try again later.");
}
