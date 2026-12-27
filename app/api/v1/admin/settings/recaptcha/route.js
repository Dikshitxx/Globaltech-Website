import { revalidatePath } from "next/cache";
import { adminRoute } from "@/lib/admin/http";
import { HttpError, json, parse } from "@/lib/api";
import { recaptchaSettingsSchema } from "@/lib/site-settings.shared";
import { decryptRecaptchaSecret, encryptRecaptchaSecret, getTestimonialSecuritySetting, readRecaptchaSettings } from "@/lib/site-settings";
import { prisma } from "@/lib/prisma";

export const GET = adminRoute("settings.recaptcha", async () => readRecaptchaSettings());

export const PUT = adminRoute("settings.recaptcha", async (request) => {
  const input = parse(recaptchaSettingsSchema, await json(request));
  const current = await getTestimonialSecuritySetting();
  const encryptedSecret = input.secretKey
    ? encryptRecaptchaSecret(input.secretKey)
    : current.recaptchaSecretEncrypted;
  if (input.captchaEnabled) {
    if (!input.siteKey.trim()) throw new HttpError(422, "Enter the reCAPTCHA site key.", { siteKey: ["A site key is required when reCAPTCHA is enabled."] });
    if (!encryptedSecret) throw new HttpError(422, "Enter the reCAPTCHA secret key.", { secretKey: ["A secret key is required when reCAPTCHA is enabled."] });
    try {
      decryptRecaptchaSecret(encryptedSecret);
    } catch {
      throw new HttpError(422, "Re-enter the saved secret key before enabling reCAPTCHA.", { secretKey: ["The saved secret key cannot be decrypted."] });
    }
  }
  await prisma.testimonialSecuritySetting.update({
    where: { id: current.id },
    data: {
      captchaEnabled: input.captchaEnabled,
      honeypotEnabled: input.honeypotEnabled,
      rateLimitEnabled: input.rateLimitEnabled,
      emailNotificationsEnabled: input.emailNotificationsEnabled,
      recaptchaVersion: input.version,
      recaptchaSiteKey: input.siteKey,
      recaptchaSecretEncrypted: encryptedSecret,
      recaptchaMinScore: input.minScore,
    },
  });
  revalidatePath("/testimonials/submit", "page");
  return { settings: await readRecaptchaSettings() };
});
