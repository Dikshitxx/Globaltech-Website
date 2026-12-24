import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { testimonialIdSchema } from "@/lib/admin/client-policies";
import { getAdminTestimonial } from "@/lib/admin/client-content";
import AccessDenied from "@/components/admin/AccessDenied";
import TestimonialForm from "@/components/admin/TestimonialForm";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Edit testimonial" };
export const dynamic = "force-dynamic";

export default async function EditTestimonial({ params }) {
  const { access, allowed } = await pageGate("testimonials.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="viewing testimonials" />;
  const { id: rawId } = await params;
  const parsedId = testimonialIdSchema.safeParse(rawId);
  if (!parsedId.success) notFound();
  let testimonial;
  try {
    testimonial = await getAdminTestimonial(parsedId.data);
  } catch (error) {
    if (error?.status === 404) notFound();
    throw error;
  }
  return (
    <>
      <Back href="/admin/testimonials">Back to testimonials</Back>
      <Heading eyebrow="Website management / testimonials" title={`Testimonial from ${testimonial.clientName}`} description="Edit the testimonial content and its public display settings." />
      <TestimonialForm
        initial={JSON.parse(JSON.stringify(testimonial))}
        canSave={can(access, "testimonials.edit")}
        canPublish={can(access, "testimonials.publish")}
        canDelete={can(access, "testimonials.delete")}
      />
    </>
  );
}
