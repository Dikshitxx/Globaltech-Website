import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { listAdminServices, listServiceCategories } from "@/lib/admin/service-content";
import AccessDenied from "@/components/admin/AccessDenied";
import ServiceForm from "@/components/admin/ServiceForm";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "New service" };
export const dynamic = "force-dynamic";

export default async function NewService() {
  const { access, allowed } = await pageGate(["services.view", "services.create"]);
  if (!allowed) return <AccessDenied inactive={!access.active} what="creating services" />;
  const [categories, services] = await Promise.all([listServiceCategories(), listAdminServices()]);
  return (
    <>
      <Back href="/admin/services">Back to services</Back>
      <Heading eyebrow="Website management / services" title="New service" description="Add the service content, homepage presentation and search details. Save it as a draft until it is ready to publish." />
      <ServiceForm
        initial={{ categoryId: categories[0]?.id ? String(categories[0].id) : "" }}
        categories={categories}
        services={services}
        canSave
        canPublish={can(access, "services.publish")}
      />
    </>
  );
}
