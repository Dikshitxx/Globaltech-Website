import { revalidatePath } from "next/cache";
import { HttpError, json } from "@/lib/api";
import { adminRoute } from "@/lib/admin/http";
import { deleteAdminCategory, moveAdminCategory, saveAdminCategory } from "@/lib/admin/category-content";

const idOf = async (context) => (await context.params).id;
const refreshCategories = () => {
  revalidatePath("/admin/categories", "page");
  revalidatePath("/admin/products", "page");
  revalidatePath("/products", "page");
  revalidatePath("/products/[slug]", "page");
  revalidatePath("/", "layout");
};

export const PUT = adminRoute("categories.edit", async (request, context, user) => {
  const category = await saveAdminCategory(request, user, await idOf(context), await json(request));
  refreshCategories();
  return category;
});

export const PATCH = adminRoute("categories.edit", async (request, context, user) => {
  const input = await json(request);
  if (input?.move !== "up" && input?.move !== "down") throw new HttpError(422, "Choose a category update.");
  const moved = await moveAdminCategory(request, user, await idOf(context), input.move);
  refreshCategories();
  return { moved };
});

export const DELETE = adminRoute("categories.delete", async (request, context, user) => {
  const category = await deleteAdminCategory(request, user, await idOf(context));
  refreshCategories();
  return category;
});
