import { revalidatePath } from "next/cache";
import { adminRoute } from "@/lib/admin/http";
import { json, parse } from "@/lib/api";
import { requirePermission } from "@/lib/admin/rbac";
import { teamMemberPublishBody } from "@/lib/admin/team-member-policies";
import {
  deleteAdminTeamMember,
  getAdminTeamMember,
  saveAdminTeamMember,
  setAdminTeamMemberPublished,
} from "@/lib/admin/team-members";

const idOf = async (context) => (await context.params).id;
const refreshTeam = () => {
  revalidatePath("/", "page");
  revalidatePath("/about/team", "page");
  revalidatePath("/admin/team", "page");
};

export const GET = adminRoute("team.view", async (_request, context) => getAdminTeamMember(await idOf(context)));

export const PUT = adminRoute("team.edit", async (request, context, user) => {
  const input = await json(request);
  if (Object.hasOwn(input || {}, "published")) await requirePermission(user, "team.publish");
  const member = await saveAdminTeamMember(request, user, await idOf(context), input);
  refreshTeam();
  return member;
});

export const PATCH = adminRoute("team.view", async (request, context, user) => {
  const input = parse(teamMemberPublishBody, await json(request));
  await requirePermission(user, "team.publish");
  const member = await setAdminTeamMemberPublished(request, user, await idOf(context), input.published);
  refreshTeam();
  return member;
});

export const DELETE = adminRoute("team.delete", async (request, context, user) => {
  const member = await deleteAdminTeamMember(request, user, await idOf(context));
  refreshTeam();
  return member;
});
