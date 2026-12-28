import Link from "next/link";
import { Plus } from "lucide-react";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { parse } from "@/lib/api";
import { teamMemberListQuery } from "@/lib/admin/team-member-policies";
import { listAdminTeamMembers } from "@/lib/admin/team-members";
import AccessDenied from "@/components/admin/AccessDenied";
import { RowActions } from "@/components/admin/ContentAdmin";
import { Badge, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Team" };
export const dynamic = "force-dynamic";

export default async function TeamAdminPage({ searchParams }) {
  const { access, allowed } = await pageGate("team.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="team members" />;
  const params = await searchParams;
  const filters = parse(teamMemberListQuery, {
    q: Array.isArray(params?.q) ? params.q[0] : params?.q || "",
    status: Array.isArray(params?.status) ? params.status[0] : params?.status || "all",
  });
  const members = await listAdminTeamMembers(filters);
  const canCreate = can(access, "team.create");
  const canEdit = can(access, "team.edit");
  const canPublish = can(access, "team.publish");
  const canDelete = can(access, "team.delete");

  return (
    <>
      <Heading eyebrow="Website management / team" title="Team" description="Manage the team profiles shown on the Company Team page.">
        {canCreate && <Link className="ops-btn ops-primary" href="/admin/team/new"><Plus size={15} aria-hidden /> New team member</Link>}
      </Heading>
      <form className="ops-filters" method="get" action="/admin/team">
        <label className="ops-search">Search<div><input type="search" name="q" maxLength={120} defaultValue={filters.q} placeholder="Name, position or department" /></div></label>
        <label>Status<select name="status" defaultValue={filters.status}><option value="all">All profiles</option><option value="published">Published</option><option value="unpublished">Unpublished</option></select></label>
        <button className="ops-btn ops-primary" type="submit">Filter</button>
        <Link className="ops-link" href="/admin/team">Reset</Link>
      </form>
      {members.length ? (
        <div className="ops-scroll" tabIndex={0} role="region" aria-label="Team members">
          <table>
            <thead><tr><th>Member</th><th>Position</th><th>Department</th><th>Status</th><th>Department order</th><th>Member order</th><th>Actions</th></tr></thead>
            <tbody>{members.map((member) => (
              <tr key={member.id}>
                <td data-label="Member">
                  <span className="ops-person">
                    {member.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="ops-thumb" src={member.image} alt="" loading="lazy" />
                    ) : <span className="ops-thumb ops-thumb-empty" aria-hidden="true">{member.name.slice(0, 1).toUpperCase()}</span>}
                    <span className="ops-content-title">{member.name}</span>
                  </span>
                </td>
                <td data-label="Position">{member.position}</td>
                <td data-label="Department">{member.department}</td>
                <td data-label="Status"><Badge value={member.published ? "ACTIVE" : "INACTIVE"} label={member.published ? "Published" : "Unpublished"} /></td>
                <td data-label="Department order">{member.departmentOrder}</td>
                <td data-label="Member order">{member.displayOrder}</td>
                <td data-label="Actions">
                  <RowActions
                    endpoint={`admin/team-members/${member.id}`}
                    name={member.name}
                    published={member.published}
                    canPublish={canPublish}
                    canMove={false}
                    editHref={canEdit ? `/admin/team/${member.id}` : undefined}
                    canDelete={canDelete}
                  />
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <p className="ops-empty">No team profiles match this filter.</p>}
    </>
  );
}
