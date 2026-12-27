import Link from "next/link";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { listAdminServices, listServiceCategories } from "@/lib/admin/service-content";
import AccessDenied from "@/components/admin/AccessDenied";
import ServiceForm from "@/components/admin/ServiceForm";
import { Back, Heading, Notice } from "@/components/admin/Panel";

export const metadata = { title: "New service" };
export const dynamic = "force-dynamic";

export default async function NewService() {
  const { access, allowed } = await pageGate(["services.view", "services.create"]);
  if (!allowed) return <AccessDenied inactive={!access.active} what="creating services" />;
  const [categories, services] = await Promise.all([listServiceCategories(), listAdminServices()]);
  const canManageCategories = can(access, "services.taxonomy");
  return (
    <>
      <Back href="/admin/services">Back to services</Back>
      <Heading eyebrow="Website management / services" title="New service" description="Add the service content, homepage presentation and search details. Save it as a draft until it is ready to publish." />
      {!categories.length && (
        <Notice>
          A service category is required before you can save a service. {canManageCategories ? (
            <Link className="ops-link" href="/admin/services/categories">Create the first category</Link>
          ) : "Ask an administrator with taxonomy access to create one."}
        </Notice>
      )}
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
