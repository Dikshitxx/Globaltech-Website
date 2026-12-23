import Link from "next/link";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { listRoles } from "@/lib/admin/staff";
import { date } from "@/lib/admin/directory";
import AccessDenied from "@/components/admin/AccessDenied";
import { Action, Badge, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Roles" };

export default async function RolesPage({ searchParams }) {
  const { access, allowed } = await pageGate("roles.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="roles" />;
  const params = await searchParams;
  const roles = await listRoles({ q: params.q || "", status: ["active", "inactive"].includes(params.status) ? params.status : "" });
  return (
    <>
      <Heading eyebrow="Operations / Administration" title="Roles" description="Custom roles group permissions. Assign them to staff on the Role assignment page. Super Admin is a protected designation, not a role.">
        {can(access, "roles.create") && (
          <Action primary href="/admin/roles/new">
            New role
          </Action>
        )}
      </Heading>
      <form className="ops-filters" method="get" action="/admin/roles">
        <label>
          Search
          <input type="search" name="q" defaultValue={params.q || ""} placeholder="Role name or description" />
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
      <section className="ops-card">
        <div className="ops-cardhead">
          <div>
            <p className="ops-label">Directory / roles</p>
            <h2>{roles.length} roles</h2>
          </div>
        </div>
        {roles.length ? (
          <div className="ops-scroll">
            <table className="ops-table-cards">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Description</th>
                  <th>Permissions</th>
                  <th>Assigned staff</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>
                    <span className="ops-sr">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {roles.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Role">
                      <Link href={`/admin/roles/${r.id}`}>{r.name}</Link>
                    </td>
                    <td data-label="Description">{r.description || <span className="ops-weak">—</span>}</td>
                    <td data-label="Permissions">{r._count.permissions}</td>
                    <td data-label="Staff">{r._count.staff}</td>
                    <td data-label="Status">
                      <Badge value={r.active ? "ACTIVE" : "INACTIVE"} />
                    </td>
                    <td data-label="Created">{date(r.createdAt)}</td>
                    <td>
                      <Link className="ops-btn" href={`/admin/roles/${r.id}`}>
                        {can(access, "roles.edit") || can(access, "roles.permissions") ? "Edit" : "View"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="ops-empty">{params.q || params.status ? "No roles match these filters." : "No roles yet. Create one to start giving staff access."}</p>
        )}
      </section>
    </>
  );
}
