import { pageGate } from "@/lib/admin/access";
import { PERMISSION_GROUPS, SELF_SERVICE, can } from "@/lib/admin/permissions";
import { syncPermissionCatalog } from "@/lib/admin/rbac";
import AccessDenied from "@/components/admin/AccessDenied";
import RoleForm from "@/components/admin/RoleForm";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "New role" };

export default async function NewRolePage() {
  const { access, allowed } = await pageGate(["roles.view", "roles.create"]);
  if (!allowed) return <AccessDenied inactive={!access.active} what="creating roles" />;
  await syncPermissionCatalog();
  return (
    <>
      <Back href="/admin/roles">Back to roles</Back>
      <Heading eyebrow="Administration / roles" title="Create role" description="Name the role, then switch on the permissions it should grant." />
      <RoleForm groups={PERMISSION_GROUPS} selfService={SELF_SERVICE} canEditDetails canEditPermissions={can(access, "roles.permissions")} canDelete={false} />
    </>
  );
}
