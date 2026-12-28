import { z } from "zod";
import { HttpError, json, parse, route } from "@/lib/api";
import { clientIp, enforceRateLimit, rateLimitKey } from "@/lib/rateLimit";
import { createNewsletterToken, hashNewsletterToken, newsletterErrorContext } from "@/lib/newsletter";
import { consumeNewsletterUnsubscribe } from "@/lib/newsletter-unsubscribe";
import { prisma } from "@/lib/prisma";

const tokenBody = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).strict();

export const POST = route(async (request) => {
  try {
    await enforceRateLimit(rateLimitKey(`newsletter-unsubscribe:ip:${clientIp(request)}`), 12, 60 * 60 * 1000);
    const { token } = parse(tokenBody, await json(request));
    const tokenHash = hashNewsletterToken(token);
    const replacement = createNewsletterToken();
    await consumeNewsletterUnsubscribe(tokenHash, replacement.hash, prisma.newsletterSubscriber);
    return { message: "This address has been unsubscribed from the newsletter." };
  } catch (error) {
    if (error instanceof HttpError) throw error;
    console.error("Newsletter unsubscribe request failed.", newsletterErrorContext(error));
    throw new HttpError(503, "Newsletter unsubscribe is temporarily unavailable. Please try again later.");
  }
});
