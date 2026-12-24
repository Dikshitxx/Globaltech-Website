import Link from "next/link";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { listServiceCategories } from "@/lib/admin/service-content";
import AccessDenied from "@/components/admin/AccessDenied";
import ServiceCategories from "@/components/admin/ServiceCategories";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Service categories" };
export const dynamic = "force-dynamic";

export default async function ServiceCategoriesAdmin() {
  const { access, allowed } = await pageGate("services.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="service categories" />;
  const categories = await listServiceCategories();
  return (
    <>
      <Back href="/admin/services">Back to services</Back>
      <Heading eyebrow="Website management / services" title="Service categories" description="Organise services into categories for website labels and admin filters.">
        <Link className="ops-btn" href="/admin/services">Services</Link>
      </Heading>
      <ServiceCategories initial={categories} canManage={can(access, "services.taxonomy")} />
    </>
  );
}
