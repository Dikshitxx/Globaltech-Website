import HomeProductsCarousel from "@/components/products/home-products-carousel";
import IrdBillingCallout from "@/components/products/ird-billing-callout";
import { getPublishedProducts } from "@/lib/products";

export default async function HomeProductsShowcase() {
  const products = (await getPublishedProducts({ featuredOnly: true })).map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category,
    tagline: product.tagline,
    shortDescription: product.shortDescription,
    image: {
      src: product.images.card.src,
      alt: product.images.card.alt,
    },
  }));

  return (
    <section
      aria-labelledby="home-products-heading"
      className="w-full border-y border-[#E3EAF2] bg-[#F8FBFF]"
      id="home-products"
    >
      <div className="mx-auto max-w-[1440px] px-5 pt-4 pb-14 sm:px-8 sm:pb-16 lg:px-10 lg:pb-20">
        <HomeProductsCarousel
          headerAddon={<IrdBillingCallout compact />}
          products={products}
        />
      </div>
    </section>
  );
}
