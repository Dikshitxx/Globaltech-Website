import { revalidatePath } from "next/cache";
import { json, parse } from "@/lib/api";
import { adminRoute } from "@/lib/admin/http";
import { requirePermission } from "@/lib/admin/rbac";
import { listAdminProducts, saveAdminProduct } from "@/lib/admin/product-content";
import { productListQuery } from "@/lib/admin/product-policies";

function refreshProducts() {
  revalidatePath("/", "layout");
  revalidatePath("/products", "page");
  revalidatePath("/products/[slug]", "page");
  revalidatePath("/clients", "page");
  revalidatePath("/contact", "page");
}

export const GET = adminRoute("products.view", async (request) => {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  if (params.categoryId === "") delete params.categoryId;
  return { rows: await listAdminProducts(parse(productListQuery, params)) };
});

export const POST = adminRoute("products.create", async (request, _context, user) => {
  const input = await json(request);
  if (input?.published === true) await requirePermission(user, "product.publish");
  const product = await saveAdminProduct(request, user, undefined, input);
  refreshProducts();
  return product;
});
