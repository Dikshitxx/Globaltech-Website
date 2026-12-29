import { adminRoute } from "@/lib/admin/http";
import { setSuperAdmin } from "@/lib/admin/staff";
import { HttpError, json, parse } from "@/lib/api";
import { idSchema } from "@/lib/admin/policies";

export const PUT = adminRoute("staff.status", async (request, context, user, access) => {
  if (!access.superAdmin) throw new HttpError(403, "Only a Super Admin can change this designation.");
  return { user: await setSuperAdmin(user, access, parse(idSchema, (await context.params).id), await json(request), request) };
});
