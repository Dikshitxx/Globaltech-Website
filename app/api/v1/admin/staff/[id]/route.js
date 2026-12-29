import { adminRoute } from "@/lib/admin/http";
import { readStaff, updateStaff } from "@/lib/admin/staff";
import { json, parse } from "@/lib/api";
import { idSchema } from "@/lib/admin/policies";

const staffId = async (context) => parse(idSchema, (await context.params).id);

export const GET = adminRoute("staff.view", async (_request, context) => readStaff(await staffId(context)));

export const PATCH = adminRoute("staff.edit", async (request, context, user, access) => ({
  user: await updateStaff(user, access, await staffId(context), await json(request), request),
}));
