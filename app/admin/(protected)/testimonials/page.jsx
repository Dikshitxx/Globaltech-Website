import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { parse } from "@/lib/api";
import { testimonialListQuery } from "@/lib/admin/client-policies";
import { listAdminTestimonials } from "@/lib/admin/client-content";
import AccessDenied from "@/components/admin/AccessDenied";
import { RowActions } from "@/components/admin/ContentAdmin";
import { Badge, Heading } from "@/components/admin/Panel";
import TestimonialModerationActions from "@/components/admin/TestimonialModerationActions";

export const metadata = { title: "Testimonials" };
export const dynamic = "force-dynamic";

export default async function TestimonialsAdmin({ searchParams }) {
  const { access, allowed } = await pageGate("testimonials.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="testimonials" />;
  const params = await searchParams;
  const filters = parse(testimonialListQuery, {
    q: Array.isArray(params?.q) ? params.q[0] : params?.q || "",
    status: Array.isArray(params?.status) ? params.status[0] : params?.status || "all",
  });
  const testimonials = await listAdminTestimonials(filters);
  const canCreate = can(access, "testimonials.create");
  const canEdit = can(access, "testimonials.edit");
  const canPublish = can(access, "testimonials.publish");
  const canReview = can(access, "testimonials.review");
  const canDelete = can(access, "testimonials.delete");

  return (
    <>
      <Heading eyebrow="Website management / testimonials" title="Testimonials" description="Manage the client stories shown on the homepage, Clients page and Testimonials page.">
        {canCreate && <Link className="ops-btn ops-primary" href="/admin/testimonials/new"><Plus size={15} aria-hidden /> New testimonial</Link>}
      </Heading>
      <form className="ops-filters" method="get" action="/admin/testimonials">
        <label className="ops-search">Search<div><input type="search" name="q" maxLength={120} defaultValue={filters.q} placeholder="Client, company or testimonial" /></div></label>
        <label>Status<select name="status" defaultValue={filters.status}><option value="all">All testimonials</option><option value="PENDING">Pending review</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option></select></label>
        <button className="ops-btn ops-primary" type="submit">Filter</button>
        <Link className="ops-link" href="/admin/testimonials">Reset</Link>
      </form>
      {testimonials.length ? (
        <div className="ops-scroll" tabIndex={0} role="region" aria-label="Testimonials">
          <table>
            <thead><tr><th>Client story</th><th>Status</th><th>Homepage</th><th>Origin</th><th>Submitted</th><th>Actions</th></tr></thead>
            <tbody>
              {testimonials.map((testimonial, index) => (
                <tr key={testimonial.id}>
                  <td data-label="Client story">
                    {testimonial.position && <small className="mr-2 text-slate-500">{testimonial.position}</small>}
                    {testimonial.avatarUrl && <Image alt="" className="mr-3 inline-block rounded-full object-cover align-middle" height={38} src={testimonial.avatarUrl} unoptimized width={38} />}
                    <small className="mr-2 text-slate-500">{testimonial.sample ? "Sample content" : ["PUBLIC", "CLIENT_SUBMITTED"].includes(testimonial.source) ? "Public submission" : "Admin entry"}</small>
                    <span className="ops-content-title">{testimonial.clientName}{testimonial.company ? ` · ${testimonial.company}` : ""}
                      <small>{testimonial.quote.length > 120 ? `${testimonial.quote.slice(0, 120)}…` : testimonial.quote}</small>
                    </span>
                  </td>
                  <td data-label="Status"><Badge value={testimonial.status} label={`${testimonial.status[0]}${testimonial.status.slice(1).toLowerCase()}${testimonial.status === "APPROVED" ? testimonial.active ? " · Active" : " · Inactive" : ""}`} /></td>
                  <td data-label="Homepage">{testimonial.featured ? "Featured" : "—"}</td>
                  <td data-label="Origin">{testimonial.originTag || "General"}</td>
                  <td data-label="Submitted">{new Date(testimonial.createdAt).toLocaleDateString()}</td>
                  <td data-label="Actions">
                    <span className="ops-actions">
                      <TestimonialModerationActions testimonial={testimonial} canReview={canReview} canPublish={canPublish} canEdit={canEdit} />
                      <RowActions
                        endpoint={`admin/testimonials/${testimonial.id}`}
                        name={`testimonial from ${testimonial.clientName}`}
                        published={false}
                        canPublish={false}
                        canMove={canEdit}
                        move={{ up: index > 0, down: index < testimonials.length - 1 }}
                        editHref={canEdit ? `/admin/testimonials/${testimonial.id}` : undefined}
                        canDelete={canDelete && testimonial.status === "APPROVED"}
                      />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="ops-empty">No testimonials match this filter.</p>}
    </>
  );
}
