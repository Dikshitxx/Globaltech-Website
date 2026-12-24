import { revalidatePath } from "next/cache";
import { adminRoute } from "@/lib/admin/http";
import { json, parse } from "@/lib/api";
import { requirePermission } from "@/lib/admin/rbac";
import { clientListQuery } from "@/lib/admin/client-policies";
import { listAdminClients, saveAdminClient } from "@/lib/admin/client-content";

const refreshClients = () => {
  revalidatePath("/", "page");
  revalidatePath("/clients", "page");
  revalidatePath("/testimonials", "page");
  revalidatePath("/admin/clients", "page");
};

export const GET = adminRoute("clients.view", async (request) => {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  return { rows: await listAdminClients(parse(clientListQuery, params)) };
});

export const POST = adminRoute("clients.create", async (request, _context, user) => {
  const input = await json(request);
  if (Object.hasOwn(input || {}, "active")) await requirePermission(user, "clients.status");
  const client = await saveAdminClient(request, user, undefined, input);
  refreshClients();
  return client;
});
