import Image from "next/image";
import Link from "next/link";
import CtaSection from "@/components/CtaSection";
import ProductCard from "@/components/products/product-card";
import ProductDemoLink, {
  getProductDemoHref,
} from "@/components/products/product-demo-link";
import type { Product } from "@/data/products.data";

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 fill-none stroke-current"
      viewBox="0 0 16 16"
    >
      <path
        d="M2.5 8h10m-4.5-4.5L12.5 8 8 12.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function ProductLandingPage({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {

  return (
    <>
      <main className="min-w-0 flex-1">
        <section
          aria-labelledby="product-heading"
          className="relative isolate overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-48 -top-16 h-[600px] w-[600px] rounded-full border border-[#1685E8]/[0.09] sm:right-[-8%]"
          />
          <div className="relative mx-auto max-w-[1240px] px-5 pb-14 pt-28 sm:px-8 sm:pb-16 sm:pt-32 lg:px-10 lg:pb-20 lg:pt-36">
            <nav aria-label="Breadcrumb" className="mb-8 text-sm">
              <ol className="m-0 flex flex-wrap items-center gap-2 p-0 text-[#73849A]">
                <li className="list-none">
                  <Link
                    className="min-h-10 inline-flex items-center text-inherit no-underline hover:text-[#087BEE] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]"
                    href="/products"
                  >
                    Products
                  </Link>
                </li>
                <li aria-hidden="true" className="list-none text-[#A7B4C3]">
                  /
                </li>
                <li
                  aria-current="page"
                  className="list-none font-medium text-[#35516E]"
                >
                  {product.name}
                </li>
              </ol>
            </nav>

            <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <div className="relative z-10 max-w-[650px]">
                <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C7DDF8] bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#087BEE] sm:text-sm">
                  {product.category}
                </p>
                <h1
                  className="mb-5 text-[clamp(2.6rem,6vw,4.7rem)] font-bold leading-[1] tracking-[-0.06em] text-[#0F172A]"
                  id="product-heading"
                >
                  {product.heroTitle}
                </h1>
                <p className="mb-7 max-w-[590px] text-base leading-7 text-[#52647D] sm:text-lg sm:leading-8">
                  {product.heroDescription}
                </p>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <ProductDemoLink
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#087BEE] px-6 text-sm font-semibold text-white no-underline shadow-[0_10px_24px_rgba(8,123,238,0.2)] transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                    product={product}
                  >
                    Request a demo
                    <ArrowIcon />
                  </ProductDemoLink>
                  <Link
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-[#52647D] no-underline transition-colors hover:text-[#087BEE] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]"
                    href="#features"
                  >
                    Explore capabilities
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4 fill-none stroke-current"
                      viewBox="0 0 16 16"
                    >
                      <path
                        d="M8 2.5v11m-4.5-4.5L8 13.5l4.5-4.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.7"
                      />
                    </svg>
                  </Link>
                </div>
                <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 p-0 text-xs font-medium text-[#52647D] sm:text-sm">
                  {product.highlights.map((highlight, index) => (
                    <li className="inline-flex list-none items-center gap-2" key={`highlight-${index}`}>
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#1685E8]" />
                      {highlight}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative mx-auto w-full max-w-[550px]">
                <div className="absolute inset-5 rounded-[32px] bg-[#DCEBFB]/70 blur-2xl" />
                <div className="relative overflow-hidden rounded-[28px] border border-[#DCE7F3] bg-[radial-gradient(ellipse_at_50%_45%,#ffffff_0%,#f2f7fd_80%)] p-6 shadow-[0_20px_60px_rgba(15,39,70,0.1)] sm:p-9">
                  <div className="relative aspect-[1.35/1] w-full">
                    <Image
                      alt={product.images.hero.alt}
                      className="object-contain"
                      fill
                      priority
                      unoptimized={/^https:\/\//i.test(product.images.hero.src)}
                      sizes="(min-width: 1024px) 42vw, 100vw"
                      src={product.images.hero.src}
                    />
                  </div>
                  {product.slug === "e-commerce-solution" && (
                    <p className="mb-0 mt-3 text-center text-xs text-[#64748B]">
                      Example storefront visual from the original product page
                    </p>
                  )}
                  {product.slug === "oms-pos" && (
                    <p className="mb-0 mt-3 text-center text-xs text-[#64748B]">
                      Point-of-sale equipment shown on the original product page
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="overview-heading"
          className="border-y border-[#E3EAF2] bg-white/70"
        >
          <div className="mx-auto grid max-w-[1240px] gap-7 px-5 py-12 sm:px-8 sm:py-14 lg:grid-cols-[0.65fr_1.35fr] lg:gap-16 lg:px-10 lg:py-16">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">
                The overview
              </p>
              <h2
                className="mb-0 text-2xl font-semibold leading-tight tracking-[-0.04em] text-[#111827] sm:text-3xl"
                id="overview-heading"
              >
                {product.tagline}
              </h2>
            </div>
            <div className="space-y-4">
              {product.description.split("\n\n").map((paragraph, index) => (
                <p
                  className="m-0 text-sm leading-7 text-[#52647D] sm:text-base sm:leading-8"
                  key={`paragraph-${index}`}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="features-heading"
          className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20"
          id="features"
        >
          <div className="mb-8 max-w-2xl sm:mb-10">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">
              Product capabilities
            </p>
            <h2
              className="mb-3 text-3xl font-semibold tracking-[-0.045em] text-[#111827] sm:text-4xl"
              id="features-heading"
            >
              The work, thoughtfully connected.
            </h2>
            <p className="m-0 text-sm leading-6 text-[#64748B] sm:text-base sm:leading-7">
              Explore the capabilities described for {product.name}.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
            {product.features.map((feature, index) => (
              <article
                className={`relative overflow-hidden rounded-[22px] border border-[#DCE7F3] bg-white p-5 sm:p-7 ${
                  product.features.length > 3 && index === 0
                    ? "md:col-span-2 lg:grid lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-8"
                    : ""
                }`}
                key={`feature-${index}`}
              >
                <div>
                  <span className="mb-4 inline-grid h-9 w-9 place-items-center rounded-xl bg-[#EAF3FF] text-xs font-bold text-[#087BEE]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mb-2 text-lg font-semibold tracking-[-0.03em] text-[#111827] sm:text-xl">
                    {feature.title}
                  </h3>
                  <p className="m-0 text-sm leading-6 text-[#64748B] sm:text-base sm:leading-7">
                    {feature.description}
                  </p>
                </div>
                <ul className="mb-0 mt-5 grid gap-2.5 p-0 sm:mt-6">
                  {feature.details.map((detail, detailIndex) => (
                    <li
                      className="flex list-none gap-2.5 text-sm leading-6 text-[#35516E]"
                      key={`feature-${index}-detail-${detailIndex}`}
                    >
                      <svg
                        aria-hidden="true"
                        className="mt-1 h-4 w-4 shrink-0 fill-none stroke-[#1685E8]"
                        viewBox="0 0 16 16"
                      >
                        <path
                          d="m3.5 8 3 3 6-6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.8"
                        />
                      </svg>
                      {detail}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="benefits-heading"
          className="bg-[#F2F8FE]"
        >
          <div className="mx-auto grid max-w-[1240px] gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16 lg:px-10 lg:py-20">
            <div className="max-w-md">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">
                Practical outcomes
              </p>
              <h2
                className="mb-3 text-3xl font-semibold leading-tight tracking-[-0.045em] text-[#111827] sm:text-4xl"
                id="benefits-heading"
              >
                Built around the work your team needs to do.
              </h2>
              <p className="m-0 text-sm leading-6 text-[#64748B] sm:text-base sm:leading-7">
                Capabilities grounded in the workflows documented for this
                product.
              </p>
            </div>
            <ul className="m-0 grid gap-3 p-0 sm:grid-cols-2">
              {product.benefits.map((benefit, index) => (
                <li
                  className="flex list-none gap-3 rounded-2xl border border-white bg-white/85 p-5 text-sm leading-6 text-[#35516E] shadow-[0_4px_18px_rgba(15,39,70,0.035)] sm:text-base sm:leading-7"
                  key={`benefit-${index}`}
                >
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#EAF3FF] text-xs font-bold text-[#087BEE]">
                    {index + 1}
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="use-cases-heading"
          className="mx-auto grid max-w-[1240px] gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-20"
        >
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">
              Where it fits
            </p>
            <h2
              className="mb-5 text-3xl font-semibold tracking-[-0.045em] text-[#111827] sm:text-4xl"
              id="use-cases-heading"
            >
              Use cases and industries
            </h2>
            <ul className="m-0 grid gap-2.5 p-0">
              {product.useCases.map((useCase, index) => (
                <li
                  className="flex list-none items-start gap-3 text-sm leading-6 text-[#52647D] sm:text-base"
                  key={`use-case-${index}`}
                >
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1685E8]" />
                  {useCase}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[24px] border border-[#DCE7F3] bg-white p-6 sm:p-8">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.14em] text-[#1685E8]">
              Ideal for
            </p>
            <ul className="m-0 grid gap-3 p-0">
              {product.idealFor.map((audience, index) => (
                <li
                  className="flex list-none items-start gap-3 text-sm leading-6 text-[#35516E] sm:text-base"
                  key={`audience-${index}`}
                >
                  <svg
                    aria-hidden="true"
                    className="mt-1 h-4 w-4 shrink-0 fill-none stroke-[#1685E8]"
                    viewBox="0 0 16 16"
                  >
                    <path
                      d="m3.5 8 3 3 6-6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                    />
                  </svg>
                  {audience}
                </li>
              ))}
            </ul>
            {product.integrations.length > 0 && (
              <div className="mt-7 border-t border-[#E5ECF3] pt-5">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#1685E8]">
                  Documented connection
                </p>
                <ul className="m-0 grid gap-2 p-0">
                  {product.integrations.map((integration, index) => (
                    <li
                      className="list-none text-sm leading-6 text-[#52647D]"
                      key={`integration-${index}`}
                    >
                      {integration}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section
            aria-labelledby="related-products-heading"
            className="border-t border-[#E3EAF2] bg-white/60"
          >
            <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
              <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">
                    Explore other solutions
                  </p>
                  <h2
                    className="mb-0 text-3xl font-semibold tracking-[-0.045em] text-[#111827] sm:text-4xl"
                    id="related-products-heading"
                  >
                    More solutions to explore.
                  </h2>
                </div>
                <Link
                  className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-semibold text-[#087BEE] no-underline transition-colors hover:text-[#0564C7] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]"
                  href="/products"
                >
                  Explore all products
                  <ArrowIcon />
                </Link>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {relatedProducts.map((relatedProduct) => (
                  <ProductCard
                    compact
                    key={relatedProduct.id}
                    product={relatedProduct}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        <CtaSection
          description={`Talk with GlobalTech about how ${product.name} fits your organisation.`}
          eyebrow={`See ${product.name} in action`}
          heading="Let's walk through the workflows that matter to you."
          headingId={`${product.slug}-demo-heading`}
          primaryAction={{
            label: "Request a demo",
            href: getProductDemoHref(product),
          }}
          secondaryAction={{ label: "Share a testimonial", href: `/testimonials/submit?originTag=${product.slug}` }}
          sectionId={`${product.slug}-demo`}
        />
      </main>
    </>
  );
}

export default ProductLandingPage;
