import type { Metadata } from "next";
import Link from "next/link";
import CtaSection from "@/components/CtaSection";
import Footer from "@/components/layout/footer";
import ProductCatalogue from "@/components/products/product-catalogue";
import IrdBillingCallout from "@/components/products/ird-billing-callout";
import ProductDemoLink, {
  getProductDemoHref,
} from "@/components/products/product-demo-link";
import { getPublishedProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "Business Software Products | GlobalTech",
  description:
    "Explore GlobalTech products for accounting, payroll, healthcare, point of sale, ERP, project management, assets, and customer service.",
  alternates: { canonical: "/products" },
  openGraph: {
    title: "Business Software Products | GlobalTech",
    description:
      "Explore GlobalTech software for finance, healthcare, retail, projects, assets, and customer service.",
    type: "website",
    url: "/products",
  },
  twitter: {
    card: "summary_large_image",
    title: "Business Software Products | GlobalTech",
    description:
      "Explore GlobalTech software for finance, healthcare, retail, projects, assets, and customer service.",
  },
};

const productOrbit = [
  { label: "Accounting", position: "left-0 top-[16%]" },
  { label: "Payroll", position: "right-[5%] top-[8%]" },
  { label: "Hospital", position: "right-0 top-[43%]" },
  { label: "POS", position: "right-[12%] bottom-[5%]" },
  { label: "Lab", position: "left-[16%] bottom-[1%]" },
  { label: "E-commerce", position: "left-0 top-[55%]" },
];

function ProductEcosystemVisual() {
  return (
    <div
      aria-label="GlobalTech business software products"
      className="relative mx-auto aspect-square w-full max-w-[410px]"
      role="img"
    >
      <div className="absolute inset-[15%] rounded-full border border-[#1685E8]/15" />
      <div className="absolute inset-[27%] rounded-full border border-[#1685E8]/20" />
      <div className="absolute inset-[39%] rounded-full bg-[#087BEE]/[0.07]" />
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full text-[#1685E8]/30"
        fill="none"
        viewBox="0 0 400 400"
      >
        <path d="M200 200 68 94m132 106 237-20M200 200l173 6M200 200l108 168M200 200 91 352M200 200 24 240" stroke="currentColor" strokeDasharray="3 7" />
      </svg>
      <div className="absolute inset-[39%] grid place-items-center rounded-full border border-white bg-white text-center shadow-[0_8px_24px_rgba(15,39,70,0.12)]">
        <div>
          <span className="mx-auto mb-2 grid h-9 w-9 place-items-center rounded-xl bg-[#EAF3FF] text-[#087BEE]">
            <svg
              aria-hidden="true"
              className="h-5 w-5 fill-none stroke-current"
              viewBox="0 0 24 24"
            >
              <rect height="16" rx="2" width="18" x="3" y="4" strokeWidth="1.6" />
              <path d="M7 8h10M7 12h4m-4 4h10" strokeLinecap="round" strokeWidth="1.6" />
            </svg>
          </span>
          <span className="block text-xs font-bold tracking-[-0.02em] text-[#0F2746]">
            GlobalTech
          </span>
          <span className="mt-0.5 block text-[10px] text-[#64748B]">
            Business software
          </span>
        </div>
      </div>
      {productOrbit.map((product) => (
        <span
          className={`absolute ${product.position} rounded-full border border-[#DCE7F3] bg-white/95 px-3 py-2 text-[11px] font-semibold text-[#35516E] shadow-[0_5px_16px_rgba(15,39,70,0.08)] sm:px-4 sm:text-xs`}
          key={product.label}
        >
          {product.label}
        </span>
      ))}
    </div>
  );
}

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

export default async function ProductsPage() {
  const products = await getPublishedProducts();

  return (
    <>
      <main className="min-w-0 flex-1">
        <section
          aria-labelledby="products-heading"
          className="relative isolate overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-52 -top-32 h-[620px] w-[620px] rounded-full border border-[#1685E8]/[0.09] sm:right-[-8%]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 top-0 h-[470px] w-[470px] rounded-full border border-[#1685E8]/[0.08] sm:right-[-2%]"
          />
          <div className="relative mx-auto grid min-h-[570px] max-w-[1240px] items-center gap-8 px-5 pb-12 pt-28 sm:px-8 sm:pb-16 sm:pt-32 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:px-10 lg:pb-20 lg:pt-36">
            <div className="relative z-10 max-w-[680px]">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C7DDF8] bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#087BEE] shadow-sm sm:text-sm">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#1685E8]" />
                Software for the work behind your business
              </p>
              <h1
                className="mb-5 text-[clamp(2.8rem,6.5vw,5.2rem)] font-bold leading-[0.98] tracking-[-0.065em] text-[#0F172A]"
                id="products-heading"
              >
                Purpose-built tools.
                <span className="block text-[#087BEE]">Connected thinking.</span>
              </h1>
              <p className="mb-7 max-w-[590px] text-base leading-7 text-[#52647D] sm:text-lg sm:leading-8">
                Explore products for finance, people, healthcare, retail,
                projects, assets, customer service, and online selling. Find a
                tool for the job you need to do today.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <ProductDemoLink
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#087BEE] px-6 text-sm font-semibold text-white no-underline shadow-[0_10px_24px_rgba(8,123,238,0.2)] transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                >
                  Request a demo
                  <ArrowIcon />
                </ProductDemoLink>
                <Link
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-[#52647D] no-underline transition-colors hover:text-[#087BEE] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]"
                  href="#product-catalogue-heading"
                >
                  Browse products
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
            </div>
            <div className="relative z-10 mx-auto w-full max-w-[450px]">
              <ProductEcosystemVisual />
            </div>
          </div>
        </section>

        <ProductCatalogue products={products} />

        <IrdBillingCallout />

        <section
          aria-labelledby="ecosystem-heading"
          className="border-y border-[#E3EAF2] bg-white/65"
        >
          <div className="mx-auto grid max-w-[1240px] gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16 lg:px-10 lg:py-20">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">
                One portfolio, focused solutions
              </p>
              <h2
                className="mb-4 text-3xl font-semibold leading-tight tracking-[-0.045em] text-[#111827] sm:text-4xl"
                id="ecosystem-heading"
              >
                Start with the workflow that matters most.
              </h2>
              <p className="m-0 max-w-xl text-sm leading-7 text-[#64748B] sm:text-base">
                Each product is designed around a specific operational need.
                Some can work alongside each other too: OMS Payroll, for
                example, can automatically post journal vouchers into OMS
                Accounting.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  number: "01",
                  title: "Choose a focused solution",
                  text: "Explore the product built for your team, industry, or workflow.",
                },
                {
                  number: "02",
                  title: "See the details",
                  text: "Review source-based capabilities, use cases, and product visuals.",
                },
                {
                  number: "03",
                  title: "Talk it through",
                  text: "Ask our team for a walkthrough based on your requirements.",
                },
                {
                  number: "04",
                  title: "Connect where it fits",
                  text: "See how documented product connections can support your work.",
                },
              ].map((step) => (
                <article
                  className="rounded-2xl border border-[#E1E9F2] bg-white p-5"
                  key={step.number}
                >
                  <p className="mb-3 text-xs font-bold tracking-[0.1em] text-[#1685E8]">
                    {step.number}
                  </p>
                  <h3 className="mb-1.5 text-base font-semibold tracking-[-0.02em] text-[#111827]">
                    {step.title}
                  </h3>
                  <p className="m-0 text-sm leading-6 text-[#64748B]">
                    {step.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <CtaSection
          description="Tell us what your organisation needs to manage, and we'll help you explore the relevant product."
          eyebrow="Talk with GlobalTech"
          heading="Find the right starting point for your team."
          headingId="products-cta-heading"
          primaryAction={{
            label: "Request a demo",
            href: getProductDemoHref(),
          }}
          secondaryAction={{ label: "Share a testimonial", href: "/testimonials/submit?origin=products" }}
          sectionId="products-demo"
        />
      </main>
      <Footer />
    </>
  );
}
