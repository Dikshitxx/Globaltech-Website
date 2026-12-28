import { z } from "zod";
import { json, parse, route } from "@/lib/api";
import { clientIp, enforceRateLimit, rateLimitKey } from "@/lib/rateLimit";
import { createNewsletterToken, hashNewsletterToken } from "@/lib/newsletter";
import { consumeNewsletterUnsubscribe } from "@/lib/newsletter-unsubscribe";
import { prisma } from "@/lib/prisma";

const tokenBody = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).strict();

export const POST = route(async (request) => {
  await enforceRateLimit(rateLimitKey(`newsletter-unsubscribe:ip:${clientIp(request)}`), 12, 60 * 60 * 1000);
  const { token } = parse(tokenBody, await json(request));
  const tokenHash = hashNewsletterToken(token);
  const replacement = createNewsletterToken();
  await consumeNewsletterUnsubscribe(tokenHash, replacement.hash, prisma.newsletterSubscriber);
  return { message: "This address has been unsubscribed from the newsletter." };
});
