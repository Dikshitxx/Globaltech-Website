import type { Metadata } from "next";
import Footer from "@/components/layout/footer";
import { FaqPageExperience } from "@/components/sections/faq/faq-experience";
import { faqCategories } from "@/data/faqs";
import { getPublishedCmsPage, getPublicFaqs } from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedCmsPage("FAQ");
  const title = page?.metaTitle || page?.title || "Frequently Asked Questions | GlobalTech";
  return {
    title,
    description: page?.metaDescription || "Find answers about GlobalTech, its technology services, software development, pricing and support.",
    keywords: page?.metaKeywords || undefined,
    openGraph: { title, description: page?.metaDescription || undefined, images: page?.ogImage ? [page.ogImage] : undefined },
  };
}

export default async function FaqPage() {
  const [page, items] = await Promise.all([getPublishedCmsPage("FAQ"), getPublicFaqs()]);
  const foundCategories = [...new Set(items.map((item) => item.category))];
  const categories = [
    ...faqCategories.filter((category) => foundCategories.includes(category)),
    ...foundCategories.filter((category) => !faqCategories.includes(category as (typeof faqCategories)[number])).sort((a, b) => a.localeCompare(b)),
  ];
  return (
    <>
      <FaqPageExperience
        items={items}
        categories={categories}
        title={page?.title || "Frequently Asked Questions"}
        description="Find answers about GlobalTech, its services, software development, pricing and support."
        introHtml={page?.contentHtml || undefined}
      />
      <Footer />
    </>
  );
}
