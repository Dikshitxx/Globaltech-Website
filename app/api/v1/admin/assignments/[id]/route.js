import { adminRoute } from "@/lib/admin/http";
import { assignmentNeed, assignRole } from "@/lib/admin/staff";
import { json, parse } from "@/lib/api";
import { idSchema } from "@/lib/admin/policies";

const staffId = async (context) => parse(idSchema, (await context.params).id);

export const PUT = adminRoute(async (request, context) =>
  assignmentNeed(await staffId(context), await json(request.clone())),
async (request, context, user, access) => ({
  user: await assignRole(user, access, await staffId(context), await json(request), request),
}));
