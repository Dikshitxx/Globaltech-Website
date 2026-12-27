import { revalidatePath } from "next/cache";
import { adminRoute } from "@/lib/admin/http";
import { json, parse } from "@/lib/api";
import { requirePermission } from "@/lib/admin/rbac";
import { testimonialListQuery } from "@/lib/admin/client-policies";
import { listAdminTestimonials, saveAdminTestimonial } from "@/lib/admin/client-content";

const refreshTestimonials = () => {
  revalidatePath("/", "page");
  revalidatePath("/clients", "page");
  revalidatePath("/testimonials", "page");
  revalidatePath("/products/[slug]", "page");
  revalidatePath("/services/[slug]", "page");
  revalidatePath("/admin/testimonials", "page");
};

export const GET = adminRoute("testimonials.view", async (request) => {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  return { rows: await listAdminTestimonials(parse(testimonialListQuery, params)) };
});

export const POST = adminRoute("testimonials.create", async (request, _context, user) => {
  const input = await json(request);
  if (Object.hasOwn(input || {}, "active") || Object.hasOwn(input || {}, "featured")) await requirePermission(user, "testimonials.publish");
  const testimonial = await saveAdminTestimonial(request, user, undefined, input);
  refreshTestimonials();
  return testimonial;
});
