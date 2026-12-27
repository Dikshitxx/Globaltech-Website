import { z } from "zod";
import { HttpError, json, parse, route } from "@/lib/api";
import { clientIp, enforceRateLimit, rateLimitKey } from "@/lib/rateLimit";
import { hashNewsletterToken } from "@/lib/newsletter";
import { prisma } from "@/lib/prisma";

const tokenBody = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).strict();

export const POST = route(async (request) => {
  const { token } = parse(tokenBody, await json(request));
  await enforceRateLimit(rateLimitKey(`newsletter-unsubscribe:ip:${clientIp(request)}`), 12, 60 * 60 * 1000);
  const tokenHash = hashNewsletterToken(token);
  const subscriber = await prisma.newsletterSubscriber.findUnique({
    where: { unsubscribeTokenHash: tokenHash },
    select: { id: true },
  });
  if (!subscriber) throw new HttpError(400, "This unsubscribe link is invalid.");
  await prisma.newsletterSubscriber.update({
    where: { id: subscriber.id },
    data: {
      unsubscribedAt: new Date(),
      confirmationTokenHash: null,
      confirmationExpiresAt: null,
    },
  });
  return { message: "This address has been unsubscribed from the newsletter." };
});
