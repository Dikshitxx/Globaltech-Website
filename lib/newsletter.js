import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { sendBrandedEmail } from "@/lib/contact-email";
import { getApplicationBaseUrl } from "@/lib/globaltech-email";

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

export async function sendNewsletterConfirmation(email, confirmationToken, unsubscribeToken, baseUrl = getApplicationBaseUrl()) {
  if (!baseUrl) return "not-configured";
  const confirmationUrl = `${baseUrl}/newsletter/confirm?token=${encodeURIComponent(confirmationToken)}`;
  const unsubscribeUrl = `${baseUrl}/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;
  return sendBrandedEmail(
    email,
    "Confirm your GlobalTech newsletter subscription",
    {
      heading: "Please confirm your newsletter subscription",
      paragraphs: ["Please confirm your email address to subscribe to the GlobalTech newsletter.", "This confirmation link expires in 24 hours and can be used once. If you did not request this subscription, you can ignore this email."],
      action: { label: "Confirm subscription", url: confirmationUrl },
      unsubscribeUrl,
    },
  );
}

export async function sendNewsletterWelcome(email, unsubscribeToken) {
  const baseUrl = getApplicationBaseUrl();
  if (!baseUrl) return "not-configured";
  return sendBrandedEmail(
    email,
    "Thank You for Subscribing to GlobalTech!",
    {
      heading: "Thank you for subscribing to GlobalTech",
      paragraphs: [
        "Thank you for subscribing to the GlobalTech newsletter. We are pleased to have you with us.",
        "You will receive occasional updates about our products, technology insights, company news, and business solutions.",
        "We are glad to stay connected with you.",
      ],
      action: { label: "Visit GlobalTech", url: `${baseUrl}/` },
      unsubscribeUrl: `${baseUrl}/newsletter/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`,
    },
  );
}

export const newsletterSubscriptionMessage = "If this address can receive a subscription, we will send a confirmation email.";
