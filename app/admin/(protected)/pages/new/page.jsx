import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import AccessDenied from "@/components/admin/AccessDenied";
import { PageForm } from "@/components/admin/ContentAdmin";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "New page" };

export default async function NewPage() {
  const { access, allowed } = await pageGate(["pages.view", "pages.create"]);
  if (!allowed) return <AccessDenied inactive={!access.active} what="creating pages" />;
  return (
    <>
      <Back href="/admin/pages">Back to pages</Back>
      <Heading eyebrow="Content / pages" title="New page" description="A page of your own, such as Size Help or Store Locations, served at its own address. Mark it for the footer to link it there." />
      <PageForm
        initial={{ title: "", slug: "", content: "", published: false, showInFooter: true, position: "", metaTitle: "", metaDescription: "", metaKeywords: "", ogImage: "" }}
        canSave
        canPublish={can(access, "pages.publish")}
      />
    </>
  );
}
