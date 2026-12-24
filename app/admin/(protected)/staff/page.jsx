import Link from "next/link";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { listStaff } from "@/lib/admin/staff";
import { date } from "@/lib/admin/directory";
import AccessDenied from "@/components/admin/AccessDenied";
import Avatar from "@/components/admin/Avatar";
import { Action, Badge, Heading, Notice } from "@/components/admin/Panel";
import { StaffStatusButton } from "@/components/admin/StaffForms";

export const metadata = { title: "Admin staff" };

export default async function StaffPage({ searchParams }) {
  const { user, access, allowed } = await pageGate("staff.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="admin staff" />;
  const params = await searchParams;
  let data;
  try {
    data = await listStaff(params);
  } catch (e) {
    if (e.status !== 422 && e.name !== "ZodError") throw e;
  }
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const href = (o) => `/admin/staff?${new URLSearchParams({ ...params, ...o })}`;
  return (
    <>
      <Heading eyebrow="Operations / Administration" title="Admin staff" description="Staff accounts that can sign in to the admin. Access comes from the role assigned to each account.">
        {can(access, "staff.create") && (
          <Action primary href="/admin/staff/new">
            New staff
          </Action>
        )}
      </Heading>
      <form className="ops-filters" method="get" action="/admin/staff">
        <label>
          Search
          <input type="search" name="q" defaultValue={params.q || ""} placeholder="Name or email" />
        </label>
        <label>
          Status
          <select name="status" defaultValue={params.status || ""}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>
        <button className="ops-btn ops-primary">Apply</button>
      </form>
      {!data ? (
        <Notice>
          These filters aren’t valid. <Link href="/admin/staff">Reset filters</Link>
        </Notice>
      ) : (
        <section className="ops-card">
          <div className="ops-cardhead">
            <div>
              <p className="ops-label">Directory / staff</p>
              <h2>{data.total} staff</h2>
            </div>
          </div>
          {data.rows.length ? (
            <div className="ops-scroll">
              <table className="ops-table-cards">
                <thead>
                  <tr>
                    <th>Staff</th>
                    <th>Email</th>
                    <th>Assigned role</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>
                      <span className="ops-sr">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((r) => {
                    const self = r.id === user.id,
                      guarded = r.isSuperAdmin && !access.superAdmin;
                    return (
                      <tr key={r.id}>
                        <td data-label="Staff">
                          <span className="ops-person">
                            <Avatar user={r} size={32} />
                            <span>
                              <Link href={`/admin/staff/${r.id}`}>
                                {r.firstName} {r.lastName}
                              </Link>
                              {r.isSuperAdmin && <Badge value="ACTIVE" label="Super Admin" />}
                              {self && <small className="ops-weak"> (you)</small>}
                            </span>
                          </span>
                        </td>
                        <td data-label="Email">{r.email}</td>
                        <td data-label="Role">{r.adminRole ? `${r.adminRole.name}${r.adminRole.active ? "" : " (inactive)"}` : <span className="ops-weak">No role</span>}</td>
                        <td data-label="Status">
                          <Badge value={r.staffActive ? "ACTIVE" : "INACTIVE"} />
                        </td>
                        <td data-label="Created">{date(r.createdAt)}</td>
                        <td>
                          <div className="ops-actions">
                            <Link className="ops-btn" href={`/admin/staff/${r.id}`}>
                              {can(access, "staff.edit") && !self && !guarded ? "View / edit" : "View"}
                            </Link>
                            {can(access, "staff.status") && (
                              <StaffStatusButton staff={r} disabledReason={self ? "Your account" : guarded ? "Protected" : ""} />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="ops-empty">{params.q || params.status ? "No staff match these filters." : "No staff yet."}</p>
          )}
          {pages > 1 && (
            <nav className="ops-pages" aria-label="Staff pages">
              {data.page > 1 && <Link href={href({ page: data.page - 1 })}>Previous</Link>}
              <span>
                Page {data.page} of {pages}
              </span>
              {data.page < pages && <Link href={href({ page: data.page + 1 })}>Next</Link>}
            </nav>
          )}
        </section>
      )}
    </>
  );
}
