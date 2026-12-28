import Link from "next/link";
import { Plus } from "lucide-react";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { parse } from "@/lib/api";
import { testimonialListQuery } from "@/lib/admin/client-policies";
import {
  countAdminTestimonials,
  getAdminTestimonialCounts,
  getDuplicateTestimonialIds,
  listAdminTestimonials,
} from "@/lib/admin/client-content";
import AccessDenied from "@/components/admin/AccessDenied";
import { Heading } from "@/components/admin/Panel";
import TestimonialAdminList from "@/components/admin/TestimonialAdminList";

export const metadata = { title: "Testimonials" };
export const dynamic = "force-dynamic";

export default async function TestimonialsAdmin({ searchParams }) {
  const { access, allowed } = await pageGate("testimonials.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="testimonials" />;
  const params = await searchParams;
  const filters = parse(testimonialListQuery, {
    q: Array.isArray(params?.q) ? params.q[0] : params?.q || "",
    status: Array.isArray(params?.status) ? params.status[0] : params?.status || "all",
    page: Array.isArray(params?.page) ? params.page[0] : params?.page || 1,
  });
  const pageSize = 25;
  const [counts, totalCount, duplicateIds] = await Promise.all([
    getAdminTestimonialCounts(),
    countAdminTestimonials(filters),
    getDuplicateTestimonialIds(),
  ]);
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const page = Math.min(filters.page, totalPages);
  const rows = await listAdminTestimonials({ ...filters, page, pageSize });
  const testimonials = rows.map((testimonial) => ({
    ...testimonial,
    consentAt: testimonial.consentAt?.toISOString() ?? null,
    createdAt: testimonial.createdAt.toISOString(),
  }));

  return (
    <>
      <Heading eyebrow="Website management / testimonials" title="Testimonials" description="Review client stories, keep approved testimonials current, and manage what appears publicly.">
        {can(access, "testimonials.create") && <Link className="ops-btn ops-primary" href="/admin/testimonials/new"><Plus size={15} aria-hidden /> New testimonial</Link>}
      </Heading>
      <TestimonialAdminList
        counts={counts}
        duplicateIds={duplicateIds}
        page={page}
        pageSize={pageSize}
        permissions={{
          edit: can(access, "testimonials.edit"),
          publish: can(access, "testimonials.publish"),
          review: can(access, "testimonials.review"),
          delete: can(access, "testimonials.delete"),
        }}
        query={filters.q}
        status={filters.status}
        testimonials={testimonials}
        totalCount={totalCount}
        totalPages={totalPages}
      />
    </>
  );
}
