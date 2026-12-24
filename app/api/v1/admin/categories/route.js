import { revalidatePath } from "next/cache";
import { json } from "@/lib/api";
import { adminRoute } from "@/lib/admin/http";
import { listAdminCategories, saveAdminCategory } from "@/lib/admin/category-content";

function refreshCategories() {
  revalidatePath("/admin/categories", "page");
  revalidatePath("/admin/products", "page");
  revalidatePath("/products", "page");
  revalidatePath("/products/[slug]", "page");
  revalidatePath("/", "layout");
}

export const GET = adminRoute("categories.view", async () => ({ rows: await listAdminCategories() }));

export const POST = adminRoute("categories.create", async (request, _context, user) => {
  const category = await saveAdminCategory(request, user, undefined, await json(request));
  refreshCategories();
  return category;
});
