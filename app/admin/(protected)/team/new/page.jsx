import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { listAdminTeamMembers } from "@/lib/admin/team-members";
import AccessDenied from "@/components/admin/AccessDenied";
import TeamMemberForm from "@/components/admin/TeamMemberForm";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "New team member" };
export const dynamic = "force-dynamic";

export default async function NewTeamMemberPage() {
  const { access, allowed } = await pageGate(["team.view", "team.create"]);
  if (!allowed) return <AccessDenied inactive={!access.active} what="creating team profiles" />;
  const members = await listAdminTeamMembers();
  const displayOrder = Math.max(0, ...members.map((member) => member.displayOrder)) + 10;
  return (
    <>
      <Back href="/admin/team">Back to team</Back>
      <Heading eyebrow="Website management / team" title="New team member" description="Add a profile. New profiles remain unpublished until someone with publish access makes them public." />
      <TeamMemberForm initial={{ displayOrder, published: false }} canSave canPublish={can(access, "team.publish")} canDelete={false} />
    </>
  );
}
