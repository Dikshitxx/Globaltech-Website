import { route } from "@/lib/api";
import { clientIp, enforceRateLimit, rateLimitKey } from "@/lib/rateLimit";
import { ingestTestimonialAvatar } from "@/lib/admin/upload";
import { getTestimonialSecuritySetting } from "@/lib/site-settings";

export const runtime = "nodejs";

export const POST = route(async (request) => {
  const setting = await getTestimonialSecuritySetting();
  if (setting.rateLimitEnabled) {
    await enforceRateLimit(rateLimitKey(`public-testimonial-avatar:${clientIp(request)}`), 10, 15 * 60 * 1000);
  }
  return ingestTestimonialAvatar(request);
});
