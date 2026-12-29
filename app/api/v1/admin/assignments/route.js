import { adminRoute } from "@/lib/admin/http";
import { listAssignments } from "@/lib/admin/staff";

export const GET = adminRoute("assignments.view", async (request) =>
  listAssignments(Object.fromEntries(new URL(request.url).searchParams)),
);
