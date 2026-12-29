import Link from "next/link";
import Image from "next/image";
import Footer from "@/components/Footer";
import HeroCarousel from "@/components/sections/hero/hero-carousel";
import ClientLogoTicker from "@/components/sections/clients/client-logo-ticker";
import AboutSection from "@/components/sections/about/about-section";
import TeamIntro from "@/components/sections/team/team-intro";
import { ServiceHeadingVisual } from "@/components/sections/services/service-letter";
import serviceLetterStyles from "@/components/sections/services/service-letter.module.css";
import TestimonialsShowcase from "@/components/testimonials/TestimonialsShowcase";
import type { HomeTestimonial } from "@/data/client-reviews";
import HomeFaq from "@/components/sections/faq/home-faq";
import LatestInsights from "@/components/blog/latest-insights";
import CtaSection from "@/components/CtaSection";
import HomeProductsShowcase from "@/components/products/home-products-showcase";
import TechnologyPartners from "@/components/sections/technology-partners";
import { getPublishedServices } from "@/lib/services";
import { getActiveTestimonials } from "@/lib/clients";
import { getActiveTechnologyPartners } from "@/lib/technology-partners";
import { getPublicFaqs } from "@/lib/public-content";
import { readLayout } from "@/lib/home-layout";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type HomeService = Awaited<ReturnType<typeof getPublishedServices>>[number];

function ServiceShowcaseCard({
  service,
  index,
}: {
  service: HomeService;
  index: number;
}) {
  const serviceIcon = (() => {
    switch (service.homeIcon) {
      case "managed-it":
        return <><rect x="9" y="8" width="30" height="12" rx="2" /><rect x="9" y="27" width="30" height="12" rx="2" /><path d="M14 14h.1M19 14h12M14 33h.1M19 33h12" /></>;
      case "software-development":
        return <><path d="m17 14-10 10 10 10M31 14l10 10-10 10M28 10l-8 28" /></>;
      case "cybersecurity":
        return <><path d="M24 5 38 10v11c0 10-6 17-14 22C16 38 10 31 10 21V10l14-5Z" /><path d="m17 24 5 5 10-11" /></>;
      case "cloud":
        return <><path d="M14 34h22a8 8 0 0 0 1-16 13 13 0 0 0-25-2 9 9 0 0 0 2 18Z" /><path d="M24 32V20m-5 5 5-5 5 5" /></>;
      case "data-analytics":
        return <><path d="M8 39V9M8 39h33" /><rect x="14" y="25" width="6" height="14" rx="1" /><rect x="25" y="18" width="6" height="21" rx="1" /><rect x="36" y="11" width="5" height="28" rx="1" /></>;
      default:
        return <><rect x="6" y="8" width="15" height="15" rx="3" /><rect x="27" y="25" width="15" height="15" rx="3" /><path d="M21 15h6a5 5 0 0 1 5 5v5M15 23v5a5 5 0 0 0 5 5h7" /><circle cx="13.5" cy="15.5" r="1" /><circle cx="34.5" cy="32.5" r="1" /></>;
    }
  })();

  return (
    <article className="group flex min-h-[330px] flex-col rounded-2xl border border-[#C9DDF5] bg-white p-5 shadow-[0_10px_28px_rgba(15,50,90,0.05)] transition duration-300 hover:-translate-y-1 hover:border-[#8FC0F5] hover:shadow-[0_18px_40px_rgba(22,133,232,0.12)] focus-within:ring-2 focus-within:ring-[#087BEE] focus-within:ring-offset-2 motion-reduce:transition-none sm:min-h-[350px] sm:p-6">
      <span className="text-xs font-semibold text-[#087BEE]">{String(index + 1).padStart(2, "0")}</span>
      <div className="relative mt-3 h-40 overflow-hidden rounded-xl border border-[#D9E7F7] bg-[#F4F8FE] sm:h-44">
        <Image alt={service.homeImageAlt || service.imageAlt} className="object-contain p-2" fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw" src={service.image} />
      </div>
      <div className="mt-auto">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[#087BEE]">
          <svg aria-hidden="true" className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 48 48" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3">
            {serviceIcon}
          </svg>
          {service.category}
        </p>
        <h3 className="m-0 text-xl font-bold leading-tight tracking-[-0.03em] text-[#111827] sm:text-2xl">{service.title}</h3>
        <p className="mb-0 mt-2 max-w-sm text-sm leading-6 text-[#52647D]">{service.homeDescription || service.description}</p>
        <Link
          aria-label={`View ${service.title} services`}
          className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#087BEE] bg-white px-4 text-sm font-semibold text-[#087BEE] transition-[background-color,color,border-color,transform] hover:-translate-y-0.5 hover:bg-[#087BEE] hover:text-white active:translate-y-0 active:bg-[#0564C7] active:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]"
          href={`/services/${service.slug}`}
        >
          View service
          <svg aria-hidden="true" className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]" viewBox="0 0 16 16">
            <path d="M3 8h9M8 4l4 4-4 4" />
          </svg>
        </Link>
      </div>
    </article>
  );
}

export default async function Home() {
  const [services, testimonialRecords, partners, layout, homeFaqs] = await Promise.all([
    getPublishedServices({ featuredOnly: true }),
    getActiveTestimonials({ featuredOnly: true }),
    getActiveTechnologyPartners(),
    readLayout(prisma),
    getPublicFaqs({ featuredOnly: true, take: 5 }),
  ] as const);
  const homeTestimonials: HomeTestimonial[] = testimonialRecords.map((review) => ({
    id: review.id,
    clientType: review.clientType,
    city: review.city,
    lat: review.lat,
    lng: review.lng,
    quote: review.quote,
    shortQuote: review.quote.length > 96 ? `${review.quote.slice(0, 93).trimEnd()}…` : review.quote,
    name: review.clientName,
    role: review.position || "Client partner",
    organisation: review.company || "Client organisation",
    avatarUrl: review.avatarUrl,
    sample: review.sample,
  }));

  const servicesSection = (
    <section aria-labelledby="services-heading" className="w-full" id="services">
      <div className="mx-auto max-w-[1240px] px-5 pb-12 pt-4 sm:px-8 sm:pb-14 sm:pt-5 lg:px-10 lg:pb-16 lg:pt-6">
        <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
          <div className="mb-3 sm:mb-4">
            <h2 className="m-0 w-full text-[2.25rem] font-bold tracking-[-0.04em] text-[#111827] sm:text-[2.75rem]" id="services-heading">
              <span className={serviceLetterStyles.visuallyHidden}>Our Services</span>
              <ServiceHeadingVisual />
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-6 lg:gap-4">
          {services.map((service, index) => (
            <div className={service.homeCardWide ? "lg:col-span-4" : "lg:col-span-2"} key={service.slug}>
              <ServiceShowcaseCard service={service} index={index} />
            </div>
          ))}
        </div>
        <div className="mt-5">
          <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#087BEE] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(8,123,238,0.2)] transition-[background-color,box-shadow,transform] hover:-translate-y-0.5 hover:bg-[#0564C7] hover:shadow-[0_12px_26px_rgba(8,123,238,0.26)] active:translate-y-0 active:bg-[#0457AD] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]" href="/services">
            Explore all services
            <svg aria-hidden="true" className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]" viewBox="0 0 16 16">
              <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
  const testimonialSection = (
    <>
      <TestimonialsShowcase items={homeTestimonials} />
      <section aria-labelledby="home-testimonial-invitation" className="border-t border-[#E1E8EF] bg-[#F8FBFF] px-5 py-7 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="m-0 text-lg font-bold tracking-[-0.025em] text-[#111827]" id="home-testimonial-invitation">Worked with GlobalTech?</h2>
            <p className="m-0 mt-1 text-sm leading-6 text-[#52647D]">We&apos;d love to hear about your experience. Share your feedback with us.</p>
          </div>
          <Link className="inline-flex min-h-10 w-fit items-center gap-2 text-sm font-semibold text-[#087BEE] no-underline hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]" href="/testimonials/submit?origin=homepage">
            Share Your Experience <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </section>
    </>
  );
  const contentByKey = {
    clients: <ClientLogoTicker />,
    about: <AboutSection />,
    products: <HomeProductsShowcase />,
    services: servicesSection,
    blog: <LatestInsights />,
    testimonials: testimonialSection,
    faq: <HomeFaq items={homeFaqs} />,
  };
  let managedSlot = 0;
  const renderManagedSection = () => {
    const item = layout[managedSlot++];
    return item?.visible ? contentByKey[item.key as keyof typeof contentByKey] ?? null : null;
  };
  return (
    <>
      <main className="w-full min-w-0 flex-1">
        <section
          aria-labelledby="home-heading"
          className="relative isolate mx-auto w-full max-w-[1440px] overflow-hidden"
          id="home"
        >
          <div className="relative z-10 grid w-full min-w-0 grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="flex min-w-0 w-full flex-col justify-center px-5 pb-3 pt-24 sm:pb-5 sm:pt-28 md:min-h-[460px] md:pb-8 md:pt-24 lg:min-h-[600px] lg:pb-10 lg:pl-[clamp(48px,5.5vw,80px)] lg:pr-6">
              <div className="min-w-0 w-full max-w-full lg:max-w-[600px]">
                <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C7DDF8] bg-white/75 px-3.5 py-2 text-xs font-semibold text-[#087BEE] shadow-sm backdrop-blur-sm sm:text-sm">
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 fill-current"
                    viewBox="0 0 20 20"
                  >
                    <path d="M10 1.5 17 4v5.2c0 4.2-2.9 7.3-7 9.3-4.1-2-7-5.1-7-9.3V4l7-2.5Zm-1 11.2 5-5-1.2-1.2L9 10.3 7.2 8.5 6 9.7l3 3Z" />
                  </svg>
                  IT &amp; Business Solutions
                </p>

                <h1
                  className="mb-4 text-[clamp(30px,8.5vw,40px)] font-bold leading-[1.04] tracking-[-0.05em] text-[#0F172A] lg:text-[clamp(2.2rem,4.2vw,3.85rem)]"
                  id="home-heading"
                >
                  <span className="block">Technology that</span>
                  <span className="block">drives your</span>
                  <span className="block">
                    business <span className="text-[#087BEE]">forward.</span>
                  </span>
                </h1>

                <p className="mb-6 w-full min-w-0 max-w-[520px] break-words text-base leading-7 text-[#52647D] lg:text-lg lg:leading-8">
                  From business software to modern IT support, GlobalTech helps
                  your team work smarter and stay ahead.
                </p>

                <div className="flex flex-col items-stretch gap-1 lg:flex-row lg:flex-wrap lg:items-center lg:gap-3">
                  <Link
                    className="inline-flex min-h-12 w-full min-w-0 max-w-full items-center justify-center gap-2 rounded-full bg-[#087BEE] px-4 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(8,123,238,0.2)] transition hover:-translate-y-0.5 hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] lg:w-fit"
                    href="/services"
                  >
                    Explore Our Solutions
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]"
                      viewBox="0 0 16 16"
                    >
                      <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
                    </svg>
                  </Link>
                  <a
                    className="inline-flex min-h-11 w-full min-w-0 max-w-full items-center justify-center gap-1.5 border-0 bg-transparent px-0 text-sm font-medium text-[#087BEE] transition focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] lg:min-h-12 lg:w-fit lg:gap-2 lg:rounded-full lg:border lg:bg-white/55 lg:px-4 lg:font-semibold lg:hover:bg-white/90"
                    href="https://www.youtube.com/watch?v=gRF6DdP85IY"
                    rel="noreferrer"
                    target="_blank"
                  >
                    Watch Video
                    <svg
                      aria-hidden="true"
                      className="h-3.5 w-3.5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7] lg:hidden"
                      viewBox="0 0 16 16"
                    >
                      <path d="m5 3.5 6 4.5-6 4.5v-9Z" />
                    </svg>
                    <svg
                      aria-hidden="true"
                      className="hidden h-7 w-7 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7] lg:block"
                      viewBox="0 0 28 28"
                    >
                      <circle cx="14" cy="14" r="11" />
                      <path d="m12 9 7 5-7 5V9Z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            <HeroCarousel />
          </div>

          <div className="relative z-20 border-t border-white/80 bg-white/75 shadow-[0_-8px_32px_rgba(15,50,90,0.06)] backdrop-blur-xl">
            <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-5 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
              <p className="m-0 shrink-0 text-sm font-semibold leading-5 text-[#0F172A]">
                Our technology<br className="hidden md:block" /> capabilities
              </p>
              <ul className="m-0 flex flex-wrap items-center gap-x-6 gap-y-3 p-0 text-sm font-semibold text-[#5A7090] sm:gap-x-8 lg:gap-x-12">
                <li className="list-none">IT Support</li>
                <li className="list-none">Cloud Solutions</li>
                <li className="list-none">IT Consulting</li>
                <li className="list-none">Business Software</li>
              </ul>
            </div>
          </div>
        </section>

        {renderManagedSection()}
        {renderManagedSection()}
        <TechnologyPartners partners={partners} title="Our Technology Partners" />
        <TeamIntro />

        {renderManagedSection()}

        <section
          aria-labelledby="editorial-heading"
          className="relative isolate overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute -right-24 -top-36 h-[30rem] w-[30rem] rounded-full border border-[#1685E8]/10 sm:right-[8%] sm:top-[-18rem]" />
            <div className="absolute -right-10 -top-24 h-[22rem] w-[22rem] rounded-full border border-[#1685E8]/10 sm:right-[12%] sm:top-[-14rem]" />
            <div className="absolute right-[15%] top-16 h-3 w-3 rounded-full bg-[#1685E8]/20 blur-[1px] sm:right-[24%] sm:top-20" />
          </div>
          <div className="editorial-reveal relative mx-auto grid max-w-[1440px] gap-8 px-5 pt-8 pb-2 sm:px-8 sm:pt-10 sm:pb-3 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-12 lg:pt-12 lg:pb-4 lg:px-10 xl:pt-14 xl:pb-5">
            <h2
              className="m-0 max-w-[900px] text-[clamp(2.8rem,6.4vw,6rem)] font-bold leading-[0.94] tracking-[-0.065em] text-[#111827]"
              id="editorial-heading"
            >
              <span className="block">READY FOR</span>
              <span className="block lg:whitespace-nowrap">
                WHAT&apos;S <span className="text-[#1685E8]">NEXT?</span>
              </span>
            </h2>
            <div className="grid items-center md:justify-self-end xl:grid-cols-[0.9fr_1.15fr]">
              <div className="relative z-10 max-w-[440px]">
                <span
                  aria-hidden="true"
                  className="mb-5 block h-1 w-10 rounded-full bg-[#1685E8]"
                />
                <p className="mb-3 text-lg font-semibold tracking-[-0.02em] text-[#111827] sm:text-xl">
                  IT that keeps your business moving.
                </p>
                <p className="mb-6 text-base leading-7 text-[#64748B] sm:text-lg sm:leading-8">
                  From everyday support to secure cloud systems and custom software,
                  GlobalTech gives your team the tools and guidance to work with confidence.
                </p>
              </div>
              <Image
                alt="GlobalTech laptop connected to cloud, software and security services"
                className="hidden h-auto w-full max-w-[420px] justify-self-end object-contain xl:block"
                height={619}
                sizes="(min-width: 1536px) 400px, (min-width: 1280px) 320px, 0px"
                src="/images/services/services-ecosystem.webp"
                width={1100}
              />
            </div>
          </div>
        </section>

        {renderManagedSection()}
        {renderManagedSection()}
        {renderManagedSection()}
        {renderManagedSection()}

        <CtaSection />
      </main>

      <Footer />
    </>
  );
}
