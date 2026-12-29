import { adminRoute, STAFF } from "@/lib/admin/http";
import { json } from "@/lib/api";
import { changeOwnPassword } from "@/lib/admin/profile";

export const POST = adminRoute(STAFF, async (request, _context, user) =>
  changeOwnPassword(user, request, await json(request), request),
);
