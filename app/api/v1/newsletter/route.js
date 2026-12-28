import { z } from "zod";
import { HttpError, json, parse, route } from "@/lib/api";
import { clientIp, enforceRateLimit, rateLimitKey } from "@/lib/rateLimit";
import { prisma } from "@/lib/prisma";
import { getApplicationBaseUrl } from "@/lib/globaltech-email";

export const runtime = "nodejs";
import {
  canResendNewsletterConfirmation,
  createNewsletterToken,
  newsletterConfirmationExpiry,
  newsletterSubscriptionMessage,
  sendNewsletterConfirmation,
} from "@/lib/newsletter";

const subscriptionBody = z.object({
  email: z.email().trim().max(254).transform((email) => email.toLowerCase()),
}).strict();

export const POST = route(async (request) => {
  const { email } = parse(subscriptionBody, await json(request));
  await enforceRateLimit(rateLimitKey(`newsletter:ip:${clientIp(request)}`), 5, 15 * 60 * 1000);

  const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
  if (existing?.confirmedAt && !existing.unsubscribedAt) {
    return Response.json({ message: newsletterSubscriptionMessage }, { status: 202, headers: { "Cache-Control": "private, no-store" } });
  }
  if (existing && !canResendNewsletterConfirmation(existing.confirmationSentAt)) {
    return Response.json({ message: newsletterSubscriptionMessage }, { status: 202, headers: { "Cache-Control": "private, no-store" } });
  }

  const baseUrl = getApplicationBaseUrl();
  if (!baseUrl) {
    console.error("Newsletter verification URL is not configured for this deployment.");
    throw new HttpError(503, "Newsletter subscriptions are temporarily unavailable. Please try again later.");
  }

  await enforceRateLimit(rateLimitKey(`newsletter:email:${email}`), 1, 15 * 60 * 1000);
  const confirmation = createNewsletterToken();
  const unsubscribe = createNewsletterToken();
  const subscriber = existing
    ? await prisma.newsletterSubscriber.update({
        where: { id: existing.id },
        data: {
          confirmationTokenHash: confirmation.hash,
          confirmationExpiresAt: newsletterConfirmationExpiry(),
          confirmationSentAt: null,
          unsubscribeTokenHash: unsubscribe.hash,
          confirmedAt: null,
          unsubscribedAt: null,
        },
      })
    : await prisma.newsletterSubscriber.create({
        data: {
          email,
          confirmationTokenHash: confirmation.hash,
          confirmationExpiresAt: newsletterConfirmationExpiry(),
          unsubscribeTokenHash: unsubscribe.hash,
        },
      });

  const delivery = await sendNewsletterConfirmation(email, confirmation.token, unsubscribe.token, baseUrl);
  if (delivery !== "sent") throw new HttpError(503, "We could not send the confirmation email. Please try again later.");
  await prisma.newsletterSubscriber.update({ where: { id: subscriber.id }, data: { confirmationSentAt: new Date() } });
  return Response.json({ message: newsletterSubscriptionMessage }, { status: 202, headers: { "Cache-Control": "private, no-store" } });
});
