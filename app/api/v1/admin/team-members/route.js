import { revalidatePath } from "next/cache";
import { adminRoute } from "@/lib/admin/http";
import { json, parse } from "@/lib/api";
import { requirePermission } from "@/lib/admin/rbac";
import { teamMemberListQuery } from "@/lib/admin/team-member-policies";
import { listAdminTeamMembers, saveAdminTeamMember } from "@/lib/admin/team-members";

const refreshTeam = () => {
  revalidatePath("/", "page");
  revalidatePath("/about/team", "page");
  revalidatePath("/admin/team", "page");
};

export const GET = adminRoute("team.view", async (request) => {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  return { rows: await listAdminTeamMembers(parse(teamMemberListQuery, params)) };
});

export const POST = adminRoute("team.create", async (request, _context, user) => {
  const input = await json(request);
  if (Object.hasOwn(input || {}, "published")) await requirePermission(user, "team.publish");
  const member = await saveAdminTeamMember(request, user, undefined, input);
  refreshTeam();
  return member;
});
