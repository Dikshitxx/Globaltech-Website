import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import AccessDenied from "@/components/admin/AccessDenied";
import { FaqForm } from "@/components/admin/ContentAdmin";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "New FAQ" };

export default async function NewFaq() {
  const { access, allowed } = await pageGate(["faqs.view", "faqs.create"]);
  if (!allowed) return <AccessDenied inactive={!access.active} what="adding FAQs" />;
  const canPublish = can(access, "faqs.publish");
  return (
    <>
      <Back href="/admin/faqs">Back to FAQs</Back>
      <Heading eyebrow="Content / FAQs" title="New FAQ" description="Added at the end of the list; reorder it from the FAQ list." />
      <FaqForm initial={{ question: "", answer: "", category: "General", featured: false, published: canPublish }} canSave canPublish={canPublish} />
    </>
  );
}
