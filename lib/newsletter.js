import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { sendAdminReplyEmail } from "@/lib/contact-email";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const RESEND_AFTER_MS = 15 * 60 * 1000;

export function createNewsletterToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashNewsletterToken(token) };
}

export function hashNewsletterToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export function newsletterConfirmationExpiry() {
  return new Date(Date.now() + TOKEN_TTL_MS);
}

export function canResendNewsletterConfirmation(sentAt) {
  return !sentAt || Date.now() - sentAt.getTime() >= RESEND_AFTER_MS;
}

export async function sendNewsletterConfirmation(email, confirmationToken, unsubscribeToken) {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://globaltech.com.np").replace(/\/$/, "");
  const confirmationUrl = `${baseUrl}/newsletter/confirm?token=${encodeURIComponent(confirmationToken)}`;
  const unsubscribeUrl = `${baseUrl}/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;
  return sendAdminReplyEmail(
    email,
    "Confirm your GlobalTech newsletter subscription",
    [
      "Please confirm your newsletter subscription by opening this link:",
      confirmationUrl,
      "",
      "This link expires in 24 hours and can be used once.",
      "If you did not request this subscription, you can unsubscribe here:",
      unsubscribeUrl,
      "",
      "GlobalTech",
    ].join("\n"),
  );
}

export const newsletterSubscriptionMessage = "If this address can receive a subscription, we will send a confirmation email.";
