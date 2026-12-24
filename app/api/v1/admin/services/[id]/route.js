import { adminRoute } from "@/lib/admin/http";
import { HttpError, json } from "@/lib/api";
import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/admin/rbac";
import {
  deleteAdminService,
  getAdminService,
  moveAdminService,
  saveAdminService,
  setAdminServicePublished,
} from "@/lib/admin/service-content";

const idOf = async (context) => (await context.params).id;
const refreshServices = () => {
  revalidatePath("/", "layout");
  revalidatePath("/services", "page");
  revalidatePath("/services/[slug]", "page");
  revalidatePath("/clients", "page");
  revalidatePath("/contact", "page");
};

export const GET = adminRoute("services.view", async (_request, context) => getAdminService(await idOf(context)));

export const PUT = adminRoute("services.edit", async (request, context, user) => {
  const input = await json(request);
  if (input?.published === true) await requirePermission(user, "services.publish");
  const service = await saveAdminService(request, user, await idOf(context), input);
  refreshServices();
  return service;
});

export const PATCH = adminRoute("services.view", async (request, context, user) => {
  const input = await json(request);
  const id = await idOf(context);
  if (typeof input?.published === "boolean") {
    await requirePermission(user, "services.publish");
    const service = await setAdminServicePublished(request, user, id, input.published);
    refreshServices();
    return service;
  }
  if (input?.move === "up" || input?.move === "down") {
    await requirePermission(user, "services.edit");
    const moved = await moveAdminService(request, user, id, input.move);
    refreshServices();
    return { moved };
  }
  throw new HttpError(422, "Choose a service update.");
});

export const DELETE = adminRoute("services.delete", async (request, context, user) => {
  const service = await deleteAdminService(request, user, await idOf(context));
  refreshServices();
  return service;
});
