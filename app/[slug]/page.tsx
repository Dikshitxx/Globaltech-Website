import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/layout/footer";
import { getPublishedCustomPage } from "@/lib/public-content";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedCustomPage(slug);
  if (!page) return {};
  const title = page.metaTitle || `${page.title} | GlobalTech`;
  const description = page.metaDescription || undefined;
  const image = page.ogImage && /^\/(?:media|images)\/[\w./()-]+$/.test(page.ogImage) && !page.ogImage.includes("..") ? page.ogImage : undefined;
  return {
    title,
    description,
    keywords: page.metaKeywords || undefined,
    alternates: { canonical: `/${page.slug}` },
    openGraph: { title, description, images: image ? [image] : undefined },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

export default async function CmsPage({ params }: PageProps) {
  const { slug } = await params;
  const page = await getPublishedCustomPage(slug);
  if (!page) notFound();

  return (
    <>
      <main className="mx-auto min-w-0 max-w-[1240px] flex-1 px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
        <article className="mx-auto max-w-4xl">
          <h1 className="mb-8 text-4xl font-bold tracking-[-0.045em] text-[#111827] sm:text-5xl">{page.title}</h1>
          <div className="prose max-w-none text-[#334155] [&_a]:text-[#087BEE] [&_a]:underline [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:text-xl [&_li]:my-1 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6" dangerouslySetInnerHTML={{ __html: page.contentHtml }} />
        </article>
      </main>
      <Footer />
    </>
  );
}
