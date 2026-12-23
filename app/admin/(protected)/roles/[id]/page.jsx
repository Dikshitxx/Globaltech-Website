import Link from "next/link";
import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { PERMISSION_GROUPS, SELF_SERVICE, can } from "@/lib/admin/permissions";
import { idSchema } from "@/lib/admin/policies";
import { readRole } from "@/lib/admin/staff";
import { moment } from "@/lib/admin/directory";
import AccessDenied from "@/components/admin/AccessDenied";
import RoleForm from "@/components/admin/RoleForm";
import { Back, Heading } from "@/components/admin/Panel";

export default async function RolePage({ params }) {
  const { id } = await params;
  if (!idSchema.safeParse(Number(id)).success) notFound();
  const { access, allowed } = await pageGate("roles.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="roles" />;
  let role;
  try {
    role = JSON.parse(JSON.stringify(await readRole(Number(id))));
  } catch (e) {
    if (e.status === 404) notFound();
    throw e;
  }
  return (
    <>
      <Back href="/admin/roles">Back to roles</Back>
      <Heading eyebrow="Administration / roles" title={role.name} description={`Role #${role.id} · Updated ${moment(role.updatedAt)} NPT`} />
      <RoleForm
        key={role.updatedAt}
        role={role}
        groups={PERMISSION_GROUPS}
        selfService={SELF_SERVICE}
        canEditDetails={can(access, "roles.edit")}
        canEditPermissions={can(access, "roles.permissions")}
        canDelete={can(access, "roles.delete")}
      />
      <section className="ops-card">
        <p className="ops-label">Role / assigned staff</p>
        {role.staff.length ? (
          <ul className="ops-audit">
            {role.staff.map((s) => (
              <li key={s.id}>
                <span>
                  {can(access, "staff.view") ? <Link href={`/admin/staff/${s.id}`}>{s.firstName} {s.lastName}</Link> : `${s.firstName} ${s.lastName}`}
                  {!s.staffActive && <small className="ops-weak"> (inactive)</small>}
                </span>
                <small className="ops-weak">{s.email}</small>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ops-empty">Not assigned to anyone. It can be deleted safely.</p>
        )}
      </section>
    </>
  );
}
