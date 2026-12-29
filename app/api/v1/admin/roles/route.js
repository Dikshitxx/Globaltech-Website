import { adminRoute } from "@/lib/admin/http";
import { listRoles, saveRole } from "@/lib/admin/staff";
import { json } from "@/lib/api";

export const GET = adminRoute("roles.view", async (request) => ({
  roles: await listRoles(Object.fromEntries(new URL(request.url).searchParams)),
}));

export const POST = adminRoute("roles.create", async (request, _context, user, access) => ({
  role: await saveRole(user, access, null, await json(request), request),
}));
