import { adminRoute } from "@/lib/admin/http";
import { HttpError } from "@/lib/api";
import { ingestTestimonialImage } from "@/lib/admin/upload";
import { enforceAdminImageUploadLimit } from "@/lib/rateLimit";

export const runtime = "nodejs";

export const POST = adminRoute((request) => {
  const mode = new URL(request.url).searchParams.get("mode");
  if (mode !== "create" && mode !== "edit") throw new HttpError(422, "Choose whether you are creating or editing a testimonial.");
  return mode === "create" ? "testimonials.create" : "testimonials.edit";
}, async (request, _context, user) => {
  const field = new URL(request.url).searchParams.get("field");
  if (field !== "avatar" && field !== "companyLogo") throw new HttpError(422, "Choose a personal photo or company logo.");
  await enforceAdminImageUploadLimit(user.id);
  return ingestTestimonialImage(request, field);
});
