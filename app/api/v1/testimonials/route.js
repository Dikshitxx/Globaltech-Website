import { HttpError, json, parse, route } from "@/lib/api";
import { publicTestimonialBody } from "@/lib/admin/client-policies";
import { enforceRateLimit, clientIp, rateLimitKey } from "@/lib/rateLimit";
import { prisma } from "@/lib/prisma";
import { decryptRecaptchaSecret, getTestimonialSecuritySetting } from "@/lib/site-settings";
import { sendAdminReplyEmail } from "@/lib/contact-email";

async function verifyCaptcha(token, setting) {
  if (!token || !setting.recaptchaSecretEncrypted) throw new HttpError(422, "Complete the CAPTCHA challenge.");
  let secret;
  try {
    secret = decryptRecaptchaSecret(setting.recaptchaSecretEncrypted);
  } catch {
    throw new HttpError(503, "CAPTCHA verification is temporarily unavailable.");
  }
  const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret, response: token }),
    cache: "no-store",
  });
  if (!response.ok) throw new HttpError(503, "CAPTCHA verification is temporarily unavailable.");
  const result = await response.json();
  if (!result.success || (setting.recaptchaVersion === "v3" && (result.action !== "testimonial_submit" || Number(result.score) < setting.recaptchaMinScore))) {
    throw new HttpError(422, "CAPTCHA verification failed. Please try again.");
  }
}

export const POST = route(async (request) => {
  const input = parse(publicTestimonialBody, await json(request));
  const setting = await getTestimonialSecuritySetting();
  if (setting.honeypotEnabled && input.website.trim()) throw new HttpError(400, "Unable to submit this testimonial.");
  const duplicate = await prisma.testimonial.findFirst({
    where: {
      source: "CLIENT_SUBMITTED",
      clientName: { equals: input.clientName, mode: "insensitive" },
      company: { equals: input.company, mode: "insensitive" },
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
  if (setting.rateLimitEnabled) await enforceRateLimit(rateLimitKey(`public-testimonial:${clientIp(request)}`), 5, 15 * 60 * 1000);
  if (setting.captchaEnabled) await verifyCaptcha(input.captchaToken, setting);

  const testimonial = await prisma.testimonial.create({
    data: {
      quote: input.quote,
      clientName: input.clientName,
      position: input.position || null,
      company: input.company || null,
      companyLogo: input.companyLogo || null,
      avatarUrl: input.avatarUrl || null,
      originTag: input.originTag || null,
      source: "CLIENT_SUBMITTED",
      status: "PENDING",
      active: false,
      featured: false,
      sample: false,
      reviewedAt: null,
      version: 0,
    },
    select: { id: true },
  });

  if (setting.emailNotificationsEnabled && process.env.CONTACT_NOTIFICATION_EMAIL?.trim()) {
    await sendAdminReplyEmail(
      process.env.CONTACT_NOTIFICATION_EMAIL.trim(),
      "New testimonial awaiting review | GlobalTech",
      `A new testimonial was submitted by ${input.clientName}${input.company ? ` (${input.company})` : ""}.\n\n${input.quote}\n\nReview it in the GlobalTech admin dashboard.`,
    );
  }

  return new Response(JSON.stringify({ id: testimonial.id, message: "Thank you. Your testimonial has been submitted for review." }), { status: 201, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
});
