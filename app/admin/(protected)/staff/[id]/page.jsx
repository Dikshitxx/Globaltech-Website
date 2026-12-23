import Link from "next/link";
import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { idSchema } from "@/lib/admin/policies";
import { readStaff } from "@/lib/admin/staff";
import { moment } from "@/lib/admin/directory";
import AccessDenied from "@/components/admin/AccessDenied";
import Avatar from "@/components/admin/Avatar";
import { Back, Badge, Heading } from "@/components/admin/Panel";
import { StaffForm, StaffStatusButton, SuperAdminButton } from "@/components/admin/StaffForms";

export default async function StaffRecordPage({ params }) {
  const { id: raw } = await params;
  if (!idSchema.safeParse(Number(raw)).success) notFound();
  const { user: me, access, allowed } = await pageGate("staff.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="admin staff" />;
  let data;
  try {
    data = await readStaff(Number(raw));
  } catch (e) {
    if (e.status === 404) notFound();
    throw e;
  }
  const r = JSON.parse(JSON.stringify(data.user));
  const self = r.id === me.id,
    guarded = r.isSuperAdmin && !access.superAdmin;
  return (
    <>
      <Back href="/admin/staff">Back to admin staff</Back>
      <Heading eyebrow="Administration / staff" title={`${r.firstName} ${r.lastName}`} description={`Staff #${r.id} · Updated ${moment(r.updatedAt)} NPT`} />
      <div className="ops-profile-page">
        <section className="ops-card">
          <span className="ops-person">
            <Avatar user={r} size={56} />
            <span>
              <b>
                {r.firstName} {r.lastName}
              </b>
              <small className="ops-weak">{r.email}</small>
            </span>
          </span>
          <dl className="ops-facts">
            <dt>Status</dt>
            <dd>
              <Badge value={r.staffActive ? "ACTIVE" : "INACTIVE"} />
            </dd>
            <dt>Access</dt>
            <dd>{r.isSuperAdmin ? <Badge value="ACTIVE" label="Super Admin (all permissions)" /> : r.adminRole ? `${r.adminRole.name}${r.adminRole.active ? "" : " (inactive role: no access)"}` : "No role: no admin permissions"}</dd>
            <dt>Phone</dt>
            <dd>{r.phone}</dd>
            <dt>Created</dt>
            <dd>{moment(r.createdAt)}</dd>
          </dl>
          <div className="ops-actions">
            {can(access, "assignments.view") && !self && !guarded && (
              <Link className="ops-btn" href="/admin/assignments">
                Manage role
              </Link>
            )}
            {can(access, "staff.status") && <StaffStatusButton staff={r} disabledReason={self ? "You can’t deactivate yourself" : guarded ? "Only a Super Admin can change this account" : ""} />}
            {access.superAdmin && !self && <SuperAdminButton staff={r} />}
          </div>
          {self && <p className="ops-help">This is you. Edit your details on <Link className="ops-link" href="/admin/profile">your profile</Link>.</p>}
        </section>
        {can(access, "staff.edit") && !self && !guarded ? (
          <StaffForm staff={r} />
        ) : (
          <section className="ops-card">
            <p className="ops-label">Staff / recent activity</p>
            <Activity rows={data.activity} />
          </section>
        )}
      </div>
      {can(access, "staff.edit") && !self && !guarded && (
        <section className="ops-card">
          <p className="ops-label">Staff / recent activity</p>
          <Activity rows={data.activity} />
        </section>
      )}
    </>
  );
}

function Activity({ rows }) {
  if (!rows.length) return <p className="ops-empty">No recorded administrative activity.</p>;
  return (
    <ul className="ops-audit">
      {rows.map((a) => (
        <li key={a.id}>
          <span>{a.summary}</span>
          <small className="ops-weak">
            {moment(a.createdAt)} · {a.actor ? `${a.actor.firstName} ${a.actor.lastName}` : "System"}
          </small>
        </li>
      ))}
    </ul>
  );
}
