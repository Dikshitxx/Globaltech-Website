import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { idSchema } from "@/lib/admin/policies";
import { prisma } from "@/lib/prisma";
import AccessDenied from "@/components/admin/AccessDenied";
import { FaqForm } from "@/components/admin/ContentAdmin";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Edit FAQ" };
export const dynamic = "force-dynamic";

export default async function EditFaq({ params }) {
  const { id: raw } = await params;
  if (!idSchema.safeParse(Number(raw)).success) notFound();
  const { access, allowed } = await pageGate("faqs.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="FAQs" />;
  const faq = await prisma.faq.findUnique({ where: { id: Number(raw) } });
  if (!faq) notFound();
  return (
    <>
      <Back href="/admin/faqs">Back to FAQs</Back>
      <Heading eyebrow="Content / FAQs" title="Edit FAQ" description={faq.published ? "Published: changes show on the FAQ page when you save." : "Unpublished: hidden from the FAQ page."} />
      <FaqForm
        id={faq.id}
        initial={{ question: faq.question, answer: faq.answer, category: faq.category, featured: faq.featured, published: faq.published }}
        canSave={can(access, "faqs.edit")}
        canPublish={can(access, "faqs.publish")}
      />
    </>
  );
}
