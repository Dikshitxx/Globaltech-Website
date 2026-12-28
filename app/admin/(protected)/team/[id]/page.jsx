import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { HttpError } from "@/lib/api";
import { getAdminTeamMember } from "@/lib/admin/team-members";
import AccessDenied from "@/components/admin/AccessDenied";
import TeamMemberForm from "@/components/admin/TeamMemberForm";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Edit team member" };
export const dynamic = "force-dynamic";

export default async function EditTeamMemberPage({ params }) {
  const { access, allowed } = await pageGate("team.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="team members" />;
  const { id } = await params;
  let member;
  try {
    member = await getAdminTeamMember(id);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) notFound();
    throw error;
  }
  const canEdit = can(access, "team.edit");
  return (
    <>
      <Back href="/admin/team">Back to team</Back>
      <Heading eyebrow="Website management / team" title={member.name} description="Edit the member’s profile and public visibility." />
      <TeamMemberForm
        initial={member}
        canSave={canEdit}
        canPublish={can(access, "team.publish")}
        canDelete={can(access, "team.delete")}
      />
    </>
  );
}
