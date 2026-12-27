import { adminRoute } from "@/lib/admin/http";
import { HttpError } from "@/lib/api";
import { ingestTestimonialImage } from "@/lib/admin/upload";

export const runtime = "nodejs";

export const POST = adminRoute((request) => {
  const mode = new URL(request.url).searchParams.get("mode");
  return mode === "create" ? "testimonials.create" : "testimonials.edit";
}, async (request) => {
  const field = new URL(request.url).searchParams.get("field");
  if (field !== "avatar" && field !== "companyLogo") throw new HttpError(422, "Choose a personal photo or company logo.");
  return ingestTestimonialImage(request, field);
});
