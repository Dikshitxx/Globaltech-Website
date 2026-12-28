import { z } from "zod";
import { after } from "next/server";
import { HttpError, json, parse, route } from "@/lib/api";
import { clientIp, enforceRateLimit, rateLimitKey } from "@/lib/rateLimit";
import { createNewsletterToken, hashNewsletterToken, newsletterErrorContext, sendNewsletterWelcome } from "@/lib/newsletter";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const tokenBody = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).strict();

export const POST = route(async (request) => {
  try {
    await enforceRateLimit(rateLimitKey(`newsletter-confirm:ip:${clientIp(request)}`), 12, 60 * 60 * 1000);
    const { token } = parse(tokenBody, await json(request));
    const tokenHash = hashNewsletterToken(token);
    const subscriber = await prisma.newsletterSubscriber.findFirst({
      where: {
        confirmationTokenHash: tokenHash,
        confirmationExpiresAt: { gt: new Date() },
        confirmedAt: null,
        unsubscribedAt: null,
      },
      select: { id: true, email: true },
    });
    if (!subscriber) throw new HttpError(400, "This confirmation link is invalid, expired, or already used.");

    const result = await prisma.newsletterSubscriber.updateMany({
      where: {
        id: subscriber.id,
        confirmationTokenHash: tokenHash,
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

    const unsubscribe = createNewsletterToken();
    await prisma.newsletterSubscriber.update({
      where: { id: subscriber.id },
      data: { unsubscribeTokenHash: unsubscribe.hash },
    });
    after(async () => {
      try {
        const delivery = await sendNewsletterWelcome(subscriber.email, unsubscribe.token);
        if (delivery !== "sent") console.warn("Newsletter welcome email delivery failed.", { reason: delivery });
      } catch (error) {
        console.error("Newsletter welcome email delivery failed.", newsletterErrorContext(error));
      }
    });
    return { message: "Your newsletter subscription is confirmed." };
  } catch (error) {
    if (error instanceof HttpError) throw error;
    console.error("Newsletter confirmation request failed.", newsletterErrorContext(error));
    throw new HttpError(503, "Newsletter confirmation is temporarily unavailable. Please try again later.");
  }
});
