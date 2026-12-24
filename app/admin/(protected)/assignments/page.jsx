import { pageGate } from "@/lib/admin/access";
import { listAssignments } from "@/lib/admin/staff";
import AccessDenied from "@/components/admin/AccessDenied";
import AssignmentBoard from "@/components/admin/AssignmentBoard";
import { Heading } from "@/components/admin/Panel";

export const metadata = { title: "Role assignment" };

export default async function AssignmentsPage() {
  const { user, access, allowed } = await pageGate("assignments.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="role assignment" />;
  const data = JSON.parse(JSON.stringify(await listAssignments({})));
  return (
    <>
      <Heading eyebrow="Operations / Administration" title="Role assignment" description="Give each staff member one role. Changes apply on their next request. Only active roles can be assigned." />
      <AssignmentBoard rows={data.rows} roles={data.roles} me={user.id} />
    </>
  );
}
