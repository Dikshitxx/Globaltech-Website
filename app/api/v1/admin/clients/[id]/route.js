import { revalidatePath } from "next/cache";
import { adminRoute } from "@/lib/admin/http";
import { HttpError, json } from "@/lib/api";
import { requirePermission } from "@/lib/admin/rbac";
import {
  deleteAdminClient,
  getAdminClient,
  moveAdminClient,
  saveAdminClient,
  setAdminClientActive,
} from "@/lib/admin/client-content";

const idOf = async (context) => (await context.params).id;
const refreshClients = () => {
  revalidatePath("/", "page");
  revalidatePath("/clients", "page");
  revalidatePath("/testimonials", "page");
  revalidatePath("/admin/clients", "page");
};

export const GET = adminRoute("clients.view", async (_request, context) => getAdminClient(await idOf(context)));

export const PUT = adminRoute("clients.edit", async (request, context, user) => {
  const input = await json(request);
  if (Object.hasOwn(input || {}, "active")) await requirePermission(user, "clients.status");
  const client = await saveAdminClient(request, user, await idOf(context), input);
  refreshClients();
  return client;
});

export const PATCH = adminRoute("clients.view", async (request, context, user) => {
  const input = await json(request);
  const id = await idOf(context);
  if (typeof input?.active === "boolean") {
    await requirePermission(user, "clients.status");
    const client = await setAdminClientActive(request, user, id, input.active);
    refreshClients();
    return client;
  }
  if (input?.move === "up" || input?.move === "down") {
    await requirePermission(user, "clients.edit");
    const moved = await moveAdminClient(request, user, id, input.move);
    refreshClients();
    return { moved };
  }
  throw new HttpError(422, "Choose a client update.");
});

export const DELETE = adminRoute("clients.delete", async (request, context, user) => {
  const client = await deleteAdminClient(request, user, await idOf(context));
  refreshClients();
  return client;
});
