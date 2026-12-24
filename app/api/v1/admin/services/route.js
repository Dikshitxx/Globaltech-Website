import { adminRoute } from "@/lib/admin/http";
import { json, parse } from "@/lib/api";
import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/admin/rbac";
import { listAdminServices, saveAdminService } from "@/lib/admin/service-content";
import { serviceListQuery } from "@/lib/admin/service-policies";

export const GET = adminRoute("services.view", async (request) => {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  return { rows: await listAdminServices(parse(serviceListQuery, params)) };
});

export const POST = adminRoute("services.create", async (request, _context, user) => {
  const input = await json(request);
  if (input?.published === true) await requirePermission(user, "services.publish");
  const service = await saveAdminService(request, user, undefined, input);
  revalidatePath("/", "layout");
  revalidatePath("/services", "page");
  revalidatePath("/services/[slug]", "page");
  revalidatePath("/clients", "page");
  revalidatePath("/contact", "page");
  return service;
});
