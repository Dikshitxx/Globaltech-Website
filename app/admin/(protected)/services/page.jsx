import Link from "next/link";
import { Plus } from "lucide-react";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { listAdminServices } from "@/lib/admin/service-content";
import AccessDenied from "@/components/admin/AccessDenied";
import { RowActions } from "@/components/admin/ContentAdmin";
import { Badge, Heading } from "@/components/admin/Panel";
import styles from "./ServicesAdmin.module.css";

export const metadata = { title: "Services" };
export const dynamic = "force-dynamic";

export default async function ServicesAdmin({ searchParams }) {
  const { access, allowed } = await pageGate("services.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="services" />;
  const params = await searchParams;
  const q = Array.isArray(params?.q) ? params.q[0] : params?.q || "";
  const status = ["published", "draft"].includes(params?.status) ? params.status : "all";
  const services = await listAdminServices({ q, status });
  const canCreate = can(access, "services.create");
  const canEdit = can(access, "services.edit");
  const canPublish = can(access, "services.publish");
  const canDelete = can(access, "services.delete");

  return (
    <div className={styles.servicesTheme}>
      <Heading eyebrow="Website management / services" title="Services" description="Manage service content shown across the homepage, navigation, contact form and Services page.">
        <span className="ops-actions">
          {can(access, "services.taxonomy") && <Link className="ops-btn" href="/admin/services/categories">Manage categories</Link>}
          {canCreate && <Link className="ops-btn ops-primary" href="/admin/services/new"><Plus size={15} aria-hidden /> New service</Link>}
        </span>
      </Heading>
      <form className="ops-toolbar" method="get">
        <label>Search<input type="search" name="q" defaultValue={q} placeholder="Service name or slug" /></label>
        <label>Status<select name="status" defaultValue={status}><option value="all">All services</option><option value="published">Published</option><option value="draft">Draft</option></select></label>
        <button className="ops-btn" type="submit">Filter</button>
      </form>
      {services.length ? (
        <div className="ops-scroll" tabIndex={0} role="region" aria-label="Services">
          <table>
            <thead><tr><th>#</th><th>Service</th><th>Category</th><th>Status</th><th>Featured</th><th>Action</th></tr></thead>
            <tbody>
              {services.map((service, index) => (
                <tr key={service.id}>
                  <td data-label="#">{index + 1}</td>
                  <td data-label="Service"><span className="ops-content-title">{service.title}<small>/{service.slug}</small></span></td>
                  <td data-label="Category">{service.category.name}</td>
                  <td data-label="Status"><Badge value={service.published ? "LIVE" : "DRAFT"} label={service.published ? "Published" : "Draft"} /></td>
                  <td data-label="Featured">{service.featured ? "Yes" : "No"}</td>
                  <td>
                    <RowActions
                      endpoint={`admin/services/${service.id}`}
                      name={service.title}
                      published={service.published}
                      canPublish={canPublish}
                      canMove={canEdit}
                      move={{ up: index > 0, down: index < services.length - 1 }}
                      editHref={canEdit ? `/admin/services/${service.id}` : undefined}
                      canDelete={canDelete}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="ops-empty">No services match this filter.</p>}
    </div>
  );
}
