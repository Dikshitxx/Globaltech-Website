import { route } from "@/lib/api";
import { clientIp, enforceRateLimit, rateLimitKey } from "@/lib/rateLimit";
import { HttpError } from "@/lib/api";
import { ingestTestimonialImage } from "@/lib/admin/upload";
import { getTestimonialSecuritySetting } from "@/lib/site-settings";

export const runtime = "nodejs";

export const POST = route(async (request) => {
  const field = new URL(request.url).searchParams.get("field") || "avatar";
  if (field !== "avatar" && field !== "companyLogo") throw new HttpError(422, "Choose a personal photo or company logo.");
  const setting = await getTestimonialSecuritySetting();
  if (setting.rateLimitEnabled) {
    await enforceRateLimit(rateLimitKey(`public-testimonial-avatar:${clientIp(request)}`), 10, 15 * 60 * 1000);
  }
  return ingestTestimonialImage(request, field);
});
