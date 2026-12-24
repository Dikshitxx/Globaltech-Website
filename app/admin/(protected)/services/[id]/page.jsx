import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { getAdminService, listAdminServices, listServiceCategories } from "@/lib/admin/service-content";
import AccessDenied from "@/components/admin/AccessDenied";
import ServiceForm from "@/components/admin/ServiceForm";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Edit service" };
export const dynamic = "force-dynamic";

export default async function EditService({ params }) {
  const { access, allowed } = await pageGate("services.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="viewing services" />;
  const { id } = await params;
  const [service, categories, services] = await Promise.all([
    getAdminService(id).catch((error) => {
      if (error?.status === 404) notFound();
      throw error;
    }),
    listServiceCategories(),
    listAdminServices(),
  ]);
  const initial = {
    title: service.title,
    slug: service.slug,
    categoryId: String(service.categoryId),
    tagline: service.tagline || "",
    description: service.description,
    homeDescription: service.homeDescription || "",
    homeImageAlt: service.homeImageAlt || "",
    fullDescription: service.fullDescription || "",
    heroHeading: service.heroHeading || "",
    heroDescription: service.heroDescription || "",
    image: service.image,
    imageAlt: service.imageAlt,
    chips: service.chips,
    features: service.features,
    benefits: service.benefits,
    useCases: service.useCases,
    idealFor: service.idealFor,
    highlights: service.highlights,
    images: service.images.map(({ url, alt }) => ({ url, alt })),
    seoTitle: service.seoTitle || "",
    seoDescription: service.seoDescription || "",
    published: service.published,
    featured: service.featured,
    position: service.position,
    homeIcon: service.homeIcon,
    homeCardWide: service.homeCardWide,
    navIcon: service.navIcon,
    relatedServiceIds: service.relatedServices.map(({ relatedServiceId }) => relatedServiceId),
  };
  const canSave = can(access, "services.edit");
  return (
    <>
      <Back href="/admin/services">Back to services</Back>
      <Heading eyebrow="Website management / services" title={service.title} description={`Edit the service content shown across the website. Public URL: /services/${service.slug}`} />
      <ServiceForm
        id={service.id}
        initial={initial}
        categories={categories}
        services={services}
        canSave={canSave}
        canPublish={can(access, "services.publish")}
      />
    </>
  );
}
