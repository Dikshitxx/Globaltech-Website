import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { testimonialIdSchema } from "@/lib/admin/client-policies";
import { getAdminTestimonial } from "@/lib/admin/client-content";
import AccessDenied from "@/components/admin/AccessDenied";
import TestimonialForm from "@/components/admin/TestimonialForm";
import TestimonialContentEditForm from "@/components/admin/TestimonialContentEditForm";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Edit testimonial" };
export const dynamic = "force-dynamic";

export default async function EditTestimonial({ params, searchParams }) {
  const { access, allowed } = await pageGate("testimonials.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="viewing testimonials" />;
  const { id: rawId } = await params;
  const reviewEdit = (await searchParams)?.mode === "review";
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
      <Heading eyebrow="Website management / testimonials" title={`Testimonial from ${testimonial.clientName}`} description={reviewEdit ? "Edit testimonial content without changing its approval or visibility state." : "Edit the testimonial and its public display settings."} />
      {reviewEdit ? (
        can(access, "testimonials.edit")
          ? <TestimonialContentEditForm testimonial={JSON.parse(JSON.stringify(testimonial))} />
          : <AccessDenied inactive={!access.active} what="editing testimonial content" />
      ) : (
        <TestimonialForm
          initial={JSON.parse(JSON.stringify(testimonial))}
          canSave={can(access, "testimonials.edit")}
          canPublish={can(access, "testimonials.publish")}
          canDelete={can(access, "testimonials.delete") && testimonial.status === "APPROVED"}
        />
      )}
    </>
  );
}
