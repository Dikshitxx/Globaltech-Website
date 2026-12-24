import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { listAdminTestimonials } from "@/lib/admin/client-content";
import AccessDenied from "@/components/admin/AccessDenied";
import TestimonialForm from "@/components/admin/TestimonialForm";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "New testimonial" };
export const dynamic = "force-dynamic";

export default async function NewTestimonial() {
  const { access, allowed } = await pageGate(["testimonials.view", "testimonials.create"]);
  if (!allowed) return <AccessDenied inactive={!access.active} what="creating testimonials" />;
  const testimonials = await listAdminTestimonials();
  const displayOrder = Math.max(0, ...testimonials.map((testimonial) => Number(testimonial.displayOrder) || 0)) + 10;
  return (
    <>
      <Back href="/admin/testimonials">Back to testimonials</Back>
      <Heading eyebrow="Website management / testimonials" title="New testimonial" description="Add a client story and its homepage globe location. Keep it as a draft until approved for display." />
      <TestimonialForm
        initial={{ displayOrder, active: false, sample: false }}
        canSave
        canPublish={can(access, "testimonials.publish")}
        canDelete={false}
      />
    </>
  );
}
