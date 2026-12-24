import { revalidatePath } from "next/cache";
import { HttpError, json } from "@/lib/api";
import { adminRoute } from "@/lib/admin/http";
import { requirePermission } from "@/lib/admin/rbac";
import {
  deleteAdminProduct,
  getAdminProduct,
  moveAdminProduct,
  saveAdminProduct,
  setAdminProductPublished,
} from "@/lib/admin/product-content";

const idOf = async (context) => (await context.params).id;
const refreshProducts = () => {
  revalidatePath("/", "layout");
  revalidatePath("/products", "page");
  revalidatePath("/products/[slug]", "page");
  revalidatePath("/clients", "page");
  revalidatePath("/contact", "page");
};

export const GET = adminRoute("products.view", async (_request, context) => getAdminProduct(await idOf(context)));

export const PUT = adminRoute("products.edit", async (request, context, user) => {
  const input = await json(request);
  if (Object.hasOwn(input || {}, "published")) await requirePermission(user, "product.publish");
  const product = await saveAdminProduct(request, user, await idOf(context), input);
  refreshProducts();
  return product;
});

export const PATCH = adminRoute("products.view", async (request, context, user) => {
  const input = await json(request);
  const id = await idOf(context);
  if (typeof input?.published === "boolean") {
    await requirePermission(user, "product.publish");
    const product = await setAdminProductPublished(request, user, id, input.published);
    refreshProducts();
    return product;
  }
  if (input?.move === "up" || input?.move === "down") {
    await requirePermission(user, "products.edit");
    const moved = await moveAdminProduct(request, user, id, input.move);
    refreshProducts();
    return { moved };
  }
  throw new HttpError(422, "Choose a product update.");
});

export const DELETE = adminRoute("products.delete", async (request, context, user) => {
  const product = await deleteAdminProduct(request, user, await idOf(context));
  refreshProducts();
  return product;
});
