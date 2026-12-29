import { adminRoute, STAFF } from "@/lib/admin/http";
import { json } from "@/lib/api";
import { saveOwnProfile } from "@/lib/admin/profile";

export const PATCH = adminRoute(STAFF, async (request, _context, user) => ({
  user: await saveOwnProfile(user, await json(request), request),
}));
