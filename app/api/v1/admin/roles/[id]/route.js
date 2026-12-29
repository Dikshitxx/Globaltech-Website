import { adminRoute } from "@/lib/admin/http";
import { deleteRole, readRole, saveRole } from "@/lib/admin/staff";
import { json, parse } from "@/lib/api";
import { idSchema } from "@/lib/admin/policies";

const roleId = async (context) => parse(idSchema, (await context.params).id);

export const GET = adminRoute("roles.view", async (_request, context) => ({ role: await readRole(await roleId(context)) }));

export const PUT = adminRoute({ any: ["roles.edit", "roles.permissions"] }, async (request, context, user, access) => ({
  role: await saveRole(user, access, await roleId(context), await json(request), request),
}));

export const DELETE = adminRoute("roles.delete", async (request, context, user, access) => ({
  role: await deleteRole(user, access, await roleId(context), request),
}));
