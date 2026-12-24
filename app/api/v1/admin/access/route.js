import { adminRoute, STAFF } from "@/lib/admin/http";
import { adminAccess } from "@/lib/admin/rbac";
import { clientAccess } from "@/lib/admin/access";

export const GET = adminRoute(STAFF, async (_request, _context, user) => ({
  access: clientAccess(await adminAccess(user.id)),
}));
