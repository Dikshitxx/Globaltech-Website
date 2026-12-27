import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/layout/footer";
import ProductLandingPage from "@/components/products/product-landing-page";
import { ClientTestimonialsPreview } from "@/components/sections/testimonials/testimonials-experience";
import { getTestimonialsByOriginTag } from "@/lib/clients";
import { getPublishedProductBySlug, getPublishedProducts } from "@/lib/products";

export async function generateStaticParams() {
  const products = await getPublishedProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublishedProductBySlug(slug);

  if (!result) notFound();
  const { product } = result;

  return {
    title: product.seoTitle,
    description: product.seoDescription,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.seoTitle,
      description: product.seoDescription,
      type: "website",
      url: `/products/${product.slug}`,
      images: [product.images.hero.src],
    },
    twitter: {
      card: "summary_large_image",
      title: product.seoTitle,
      description: product.seoDescription,
      images: [product.images.hero.src],
    },
  };
}

export default async function ProductPage({
  params,
}: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const result = await getPublishedProductBySlug(slug);

  if (!result) notFound();
  const testimonials = await getTestimonialsByOriginTag(slug);

  return (
    <>
      <ProductLandingPage product={result.product} relatedProducts={result.relatedProducts} />
      <ClientTestimonialsPreview reviews={testimonials} />
      <Footer />
    </>
  );
}
