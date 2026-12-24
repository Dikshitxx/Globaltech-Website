import { adminRoute } from "@/lib/admin/http";
import { HttpError, json } from "@/lib/api";
import { revalidatePath } from "next/cache";
import {
  deleteServiceCategory,
  moveServiceCategory,
  saveServiceCategory,
} from "@/lib/admin/service-content";

const idOf = async (context) => (await context.params).id;
const refreshCategories = () => {
  revalidatePath("/admin/services", "page");
  revalidatePath("/admin/services/categories", "page");
  revalidatePath("/services", "page");
  revalidatePath("/services/[slug]", "page");
};

export const PUT = adminRoute("services.taxonomy", async (request, context, user) => {
  const category = await saveServiceCategory(request, user, await idOf(context), await json(request));
  refreshCategories();
  return category;
});

export const PATCH = adminRoute("services.taxonomy", async (request, context, user) => {
  const input = await json(request);
  if (input?.move !== "up" && input?.move !== "down")
    throw new HttpError(422, "Choose a category update.");
  const moved = await moveServiceCategory(request, user, await idOf(context), input.move);
  refreshCategories();
  return { moved };
});

export const DELETE = adminRoute("services.taxonomy", async (request, context, user) => {
  const category = await deleteServiceCategory(request, user, await idOf(context));
  refreshCategories();
  return category;
});
