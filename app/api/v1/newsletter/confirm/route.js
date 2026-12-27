import { z } from "zod";
import { HttpError, json, parse, route } from "@/lib/api";
import { clientIp, enforceRateLimit, rateLimitKey } from "@/lib/rateLimit";
import { hashNewsletterToken } from "@/lib/newsletter";
import { prisma } from "@/lib/prisma";

const tokenBody = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).strict();

export const POST = route(async (request) => {
  const { token } = parse(tokenBody, await json(request));
  await enforceRateLimit(rateLimitKey(`newsletter-confirm:ip:${clientIp(request)}`), 12, 60 * 60 * 1000);
  const result = await prisma.newsletterSubscriber.updateMany({
    where: {
      confirmationTokenHash: hashNewsletterToken(token),
      confirmationExpiresAt: { gt: new Date() },
      confirmedAt: null,
      unsubscribedAt: null,
    },
    data: {
      confirmedAt: new Date(),
      confirmationTokenHash: null,
      confirmationExpiresAt: null,
    },
  });
  if (!result.count) throw new HttpError(400, "This confirmation link is invalid, expired, or already used.");
  return { message: "Your newsletter subscription is confirmed." };
});
