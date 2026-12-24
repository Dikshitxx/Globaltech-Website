import { adminRoute } from "@/lib/admin/http";
import { json } from "@/lib/api";
import {
  listServiceCategories,
  saveServiceCategory,
} from "@/lib/admin/service-content";
import { revalidatePath } from "next/cache";

export const GET = adminRoute("services.view", async () => ({ rows: await listServiceCategories() }));

export const POST = adminRoute("services.taxonomy", async (request, _context, user) => {
  const category = await saveServiceCategory(request, user, undefined, await json(request));
  revalidatePath("/admin/services/categories", "page");
  return category;
});
