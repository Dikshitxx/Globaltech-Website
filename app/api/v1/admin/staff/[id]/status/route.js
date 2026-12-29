import { adminRoute } from "@/lib/admin/http";
import { setStaffStatus } from "@/lib/admin/staff";
import { json, parse } from "@/lib/api";
import { idSchema } from "@/lib/admin/policies";

export const PUT = adminRoute("staff.status", async (request, context, user, access) => ({
  user: await setStaffStatus(user, access, parse(idSchema, (await context.params).id), await json(request), request),
}));
