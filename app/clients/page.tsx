import Image from "next/image";
import Link from "next/link";
import CtaSection from "@/components/CtaSection";
import Footer from "@/components/layout/footer";
import { ClientTestimonialsPreview } from "@/components/sections/testimonials/testimonials-experience";
import ServicesShowcase from "@/components/sections/services/services-showcase";
import ClientFaqs from "@/components/sections/clients/client-faqs";
import ProductCard from "@/components/products/product-card";
import { getActiveClients, getActiveTestimonials } from "@/lib/clients";
import { getPublishedProducts } from "@/lib/products";
import { getPublicFaqs } from "@/lib/public-content";

export const dynamic = "force-dynamic";
import { getPublishedServices } from "@/lib/services";

export default async function ClientsPage() {
  const [clientsPageClients, testimonials, products, services, faqs] = await Promise.all([
    getActiveClients({ clientsPageOnly: true }),
    getActiveTestimonials({ featuredOnly: true }),
    getPublishedProducts({ featuredOnly: true }),
    getPublishedServices({ featuredOnly: true }),
    getPublicFaqs({ featuredOnly: true, take: 4 }),
  ] as const);
  return (
    <>
      <main className="min-w-0 flex-1">
        <section
          aria-labelledby="clients-heading"
          className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
        >
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-primary">
              Client relationships
            </p>
            <h1
              className="mb-4 text-4xl font-bold tracking-[-0.04em] text-heading sm:text-5xl"
              id="clients-heading"
            >
              Technology shaped around the way organisations work
            </h1>
            <p className="m-0 text-base leading-7 text-text sm:text-lg">
              Explore GlobalTech&apos;s client logos, selected client stories, and the products and services available to help teams move forward.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
            {clientsPageClients.map((client) => (
              <article
                className="group flex min-h-40 flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-background px-4 py-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-soft-blue hover:shadow-md"
                key={client.id}
              >
                <div className="flex h-20 w-full items-center justify-center">
                  <Image
                    alt={client.logoAlt}
                    className="h-16 w-full object-contain transition-transform duration-200 group-hover:scale-105"
                    height={100}
                    sizes="(min-width: 1024px) 220px, (min-width: 640px) 180px, 42vw"
                    src={client.logo}
                    width={220}
                  />
                </div>
                <h2 className="m-0 text-center text-sm font-semibold leading-5 text-heading">
                  {client.name}
                </h2>
              </article>
            ))}
          </div>
        </section>
      </main>
      <ClientTestimonialsPreview reviews={testimonials} />
      {products.length > 0 && (
        <section aria-labelledby="client-products-heading" className="px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
          <div className="mx-auto max-w-[1240px]">
            <header className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">Featured products</p>
                <h2 className="m-0 text-3xl font-semibold tracking-[-0.045em] text-[#111827] sm:text-4xl" id="client-products-heading">
                  Business software from GlobalTech
                </h2>
              </div>
              <Link className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-semibold text-[#087BEE] transition-colors hover:text-[#0564C7] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]" href="/products">
                Explore all products
                <svg aria-hidden="true" className="h-4 w-4 fill-none stroke-current" viewBox="0 0 16 16"><path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" /></svg>
              </Link>
            </header>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.slice(0, 3).map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          </div>
        </section>
      )}
      {services.length > 0 && (
        <section aria-labelledby="client-services-heading" className="bg-[#F5F9FE] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
          <div className="mx-auto max-w-[1240px]">
            <header className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">Featured services</p>
              <h2 className="m-0 text-3xl font-semibold tracking-[-0.045em] text-[#111827] sm:text-4xl" id="client-services-heading">
                Technology services for growing teams
              </h2>
            </header>
            <ServicesShowcase services={services} />
            <div className="mt-8 text-center">
              <Link className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#087BEE] bg-white px-5 text-sm font-semibold text-[#087BEE] transition-colors hover:bg-[#087BEE] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]" href="/services">
                Explore all services
                <svg aria-hidden="true" className="h-4 w-4 fill-none stroke-current" viewBox="0 0 16 16"><path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" /></svg>
              </Link>
            </div>
          </div>
        </section>
      )}
      <ClientFaqs items={faqs} />
      <CtaSection
        eyebrow="Talk with GlobalTech"
        heading={<>Let&apos;s discuss what your team needs next.</>}
        description="Share the products, services or technology questions you are exploring with our team."
        primaryAction={{ label: "Contact our team", href: "/contact" }}
        secondaryAction={null}
        sectionId="clients-contact"
        headingId="clients-contact-heading"
      />
      <Footer />
    </>
  );
}
