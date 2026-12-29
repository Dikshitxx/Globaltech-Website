import { adminRoute } from "@/lib/admin/http";
import { createStaff, listStaff } from "@/lib/admin/staff";
import { json } from "@/lib/api";

export const GET = adminRoute("staff.view", async (request) =>
  listStaff(Object.fromEntries(new URL(request.url).searchParams)),
);

export const POST = adminRoute("staff.create", async (request, _context, user) => ({
  user: await createStaff(user, await json(request), request),
}));
