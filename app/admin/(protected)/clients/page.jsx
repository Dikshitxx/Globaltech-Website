import Link from "next/link";
import { Plus } from "lucide-react";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { parse } from "@/lib/api";
import { clientListQuery } from "@/lib/admin/client-policies";
import { listAdminClients } from "@/lib/admin/client-content";
import AccessDenied from "@/components/admin/AccessDenied";
import { RowActions } from "@/components/admin/ContentAdmin";
import { Badge, Heading } from "@/components/admin/Panel";
import VisibilityToggle from "@/components/admin/VisibilityToggle";

export const metadata = { title: "Clients" };
export const dynamic = "force-dynamic";

export default async function ClientsAdmin({ searchParams }) {
  const { access, allowed } = await pageGate("clients.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="clients" />;
  const params = await searchParams;
  const filters = parse(clientListQuery, {
    q: Array.isArray(params?.q) ? params.q[0] : params?.q || "",
    status: Array.isArray(params?.status) ? params.status[0] : params?.status || "all",
  });
  const clients = await listAdminClients(filters);
  const canCreate = can(access, "clients.create");
  const canEdit = can(access, "clients.edit");
  const canStatus = can(access, "clients.status");
  const canDelete = can(access, "clients.delete");

  return (
    <>
      <Heading eyebrow="Website management / clients" title="Clients" description="Manage the client logos used in the homepage ticker and client directory.">
        {canCreate && <Link className="ops-btn ops-primary" href="/admin/clients/new"><Plus size={15} aria-hidden /> New client</Link>}
      </Heading>
      <form className="ops-filters" method="get" action="/admin/clients">
        <label className="ops-search">Search<div><input type="search" name="q" maxLength={120} defaultValue={filters.q} placeholder="Company name" /></div></label>
        <label>Status<select name="status" defaultValue={filters.status}><option value="all">All clients</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
        <button className="ops-btn ops-primary" type="submit">Filter</button>
        <Link className="ops-link" href="/admin/clients">Reset</Link>
      </form>
      {clients.length ? (
        <div className="ops-scroll" tabIndex={0} role="region" aria-label="Clients">
          <table>
            <thead><tr><th>Logo</th><th>Client</th><th>Status</th><th>Homepage</th><th>Clients page</th><th>Order</th><th>Actions</th></tr></thead>
            <tbody>
              {clients.map((client, index) => (
                <tr key={client.id}>
                  <td data-label="Logo">
                    {/^\/(?![\\/])[^\\\s]*$/.test(client.logo) ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="ops-thumb" src={client.logo} alt={client.logoAlt || `${client.name} logo`} loading="lazy" />
                    ) : <span className="ops-thumb ops-thumb-empty" aria-label="No client logo">—</span>}
                  </td>
                  <td data-label="Client"><span className="ops-content-title">{client.name}<small>{client.logo}</small></span></td>
                  <td data-label="Status"><Badge value={client.active ? "ACTIVE" : "INACTIVE"} label={client.active ? "Active" : "Inactive"} /></td>
                  <td data-label="Homepage">{client.featured ? "Featured" : "—"}</td>
                  <td data-label="Clients page">{client.onClientsPage ? "Shown" : "Hidden"}</td>
                  <td data-label="Order">{client.position}</td>
                  <td data-label="Actions">
                    <span className="ops-actions">
                      <VisibilityToggle endpoint={`admin/clients/${client.id}`} name={client.name} active={client.active} noun="client" canChange={canStatus} />
                      <RowActions
                        endpoint={`admin/clients/${client.id}`}
                        name={client.name}
                        published={false}
                        canPublish={false}
                        canMove={canEdit}
                        move={{ up: index > 0, down: index < clients.length - 1 }}
                        editHref={canEdit ? `/admin/clients/${client.id}` : undefined}
                        canDelete={canDelete}
                      />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="ops-empty">No clients match this filter.</p>}
    </>
  );
}
