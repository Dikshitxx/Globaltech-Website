import { revalidatePath } from "next/cache";
import { adminRoute } from "@/lib/admin/http";
import { HttpError, json } from "@/lib/api";
import { requirePermission } from "@/lib/admin/rbac";
import {
  deleteAdminTestimonial,
  getAdminTestimonial,
  moveAdminTestimonial,
  saveAdminTestimonial,
  setAdminTestimonialActive,
} from "@/lib/admin/client-content";

const idOf = async (context) => (await context.params).id;
const refreshTestimonials = () => {
  revalidatePath("/", "page");
  revalidatePath("/clients", "page");
  revalidatePath("/testimonials", "page");
  revalidatePath("/admin/testimonials", "page");
};

export const GET = adminRoute("testimonials.view", async (_request, context) => getAdminTestimonial(await idOf(context)));

export const PUT = adminRoute("testimonials.edit", async (request, context, user) => {
  const input = await json(request);
  if (Object.hasOwn(input || {}, "active")) await requirePermission(user, "testimonials.publish");
  const testimonial = await saveAdminTestimonial(request, user, await idOf(context), input);
  refreshTestimonials();
  return testimonial;
});

export const PATCH = adminRoute("testimonials.view", async (request, context, user) => {
  const input = await json(request);
  const id = await idOf(context);
  if (typeof input?.active === "boolean") {
    await requirePermission(user, "testimonials.publish");
    const testimonial = await setAdminTestimonialActive(request, user, id, input.active);
    refreshTestimonials();
    return testimonial;
  }
  if (input?.move === "up" || input?.move === "down") {
    await requirePermission(user, "testimonials.edit");
    const moved = await moveAdminTestimonial(request, user, id, input.move);
    refreshTestimonials();
    return { moved };
  }
  throw new HttpError(422, "Choose a testimonial update.");
});

export const DELETE = adminRoute("testimonials.delete", async (request, context, user) => {
  const testimonial = await deleteAdminTestimonial(request, user, await idOf(context));
  refreshTestimonials();
  return testimonial;
});
