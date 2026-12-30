import { after } from "next/server";
import { HttpError, json, parse, route } from "@/lib/api";
import { publicTestimonialBody } from "@/lib/admin/client-policies";
import { enforceRateLimit, clientIp, rateLimitKey } from "@/lib/rateLimit";
import { prisma } from "@/lib/prisma";
import { equalsInsensitive } from "@/lib/database-query";
import { decryptRecaptchaSecret, getTestimonialSecuritySetting } from "@/lib/site-settings";
import { isStoredTestimonialImage } from "@/lib/admin/upload";
import { clientSubmittedTestimonialData } from "@/lib/public-testimonial-data";
import { verifyRecaptchaToken } from "@/lib/testimonial-captcha";
import { notifySavedTestimonial } from "@/lib/testimonial-notifications";
import { enforceTestimonialHoneypot } from "@/lib/testimonial-submission-policy";
import { sendAdminReplyEmail, sendTestimonialAcknowledgement } from "@/lib/contact-email";

export const runtime = "nodejs";

async function verifyCaptcha(token, setting) {
  if (!token || !setting.recaptchaSecretEncrypted) throw new HttpError(422, "Complete the CAPTCHA challenge.");
  let secret;
  try {
    secret = decryptRecaptchaSecret(setting.recaptchaSecretEncrypted);
  } catch {
    throw new HttpError(503, "CAPTCHA verification is temporarily unavailable.");
  }
  await verifyRecaptchaToken(token, secret, setting);
}

export const POST = route(async (request) => {
  const setting = await getTestimonialSecuritySetting();
  if (setting.rateLimitEnabled) {
    await enforceRateLimit(rateLimitKey(`public-testimonial:${clientIp(request)}`), 5, 15 * 60 * 1000);
  }
  const input = parse(publicTestimonialBody, await json(request));
  enforceTestimonialHoneypot(input.website, setting.honeypotEnabled);
  const invalidImages = {};
  for (const field of ["avatarUrl", "companyLogo"]) {
    if (input[field] && !(await isStoredTestimonialImage(input[field]))) {
      invalidImages[field] = ["Choose an image uploaded through this form."];
    }
  }
  if (Object.keys(invalidImages).length) throw new HttpError(422, "Choose an image uploaded through this form.", invalidImages);
  const duplicate = await prisma.testimonial.findFirst({
    where: {
      source: "CLIENT_SUBMITTED",
      clientName: equalsInsensitive(input.clientName),
      email: input.email || null,
      company: equalsInsensitive(input.company),
      quote: input.quote,
      avatarUrl: input.avatarUrl || null,
      companyLogo: input.companyLogo || null,
      originTag: input.originTag || null,
      createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
    select: { id: true, status: true },
  });
  if (duplicate) {
    const message = duplicate.status === "PENDING" ? "Your testimonial is already submitted and awaiting review." : "This testimonial has already been submitted.";
    return new Response(JSON.stringify({ id: duplicate.id, message }), { status: 200, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
  if (setting.captchaEnabled) await verifyCaptcha(input.captchaToken, setting);

  const testimonial = await prisma.testimonial.create({
    data: clientSubmittedTestimonialData(input),
    select: { id: true },
  });

  after(async () => {
    await notifySavedTestimonial({
      id: testimonial.id,
      clientName: input.clientName,
      company: input.company,
      quote: input.quote,
      email: input.email,
      emailNotificationsEnabled: setting.emailNotificationsEnabled,
      adminRecipient: process.env.CONTACT_NOTIFICATION_EMAIL?.trim(),
    }, { sendAdmin: sendAdminReplyEmail, sendCustomer: sendTestimonialAcknowledgement });
  });

  return new Response(JSON.stringify({ id: testimonial.id, message: "Thank you. Your testimonial has been submitted for review." }), { status: 201, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
});
