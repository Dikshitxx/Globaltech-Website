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
import { homeTestimonials } from "@/data/client-reviews";
import HomeFaq from "@/components/sections/faq/home-faq";
import LatestInsights from "@/components/blog/latest-insights";
import CtaSection from "@/components/CtaSection";
import HomeProductsShowcase from "@/components/products/home-products-showcase";

const services: {
  category: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}[] = [
  {
    category: "IT operations",
    title: "Managed IT services",
    description:
      "Reliable day-to-day support to keep your business running smoothly.",
    image: "/images/services/managed-it.webp",
    imageAlt: "Isometric server room with connected blue-lit infrastructure",
  },
  {
    category: "Digital products",
    title: "Software development",
    description:
      "Thoughtful digital products built around the way your team works.",
    image: "/images/services/software-development.webp",
    imageAlt: "Glass-like technology cube with a connected digital network",
  },
  {
    category: "Digital protection",
    title: "Cybersecurity solutions",
    description:
      "Practical protection for your data, devices, and people.",
    image: "/images/services/cybersecurity.webp",
    imageAlt: "Blue security shield surrounded by connected network elements",
  },
  {
    category: "Cloud services",
    title: "Cloud integration",
    description:
      "Connect your tools and teams with secure, flexible cloud services.",
    image: "/images/services/cloud-integration.webp",
    imageAlt: "Cloud computing infrastructure with illuminated server racks",
  },
  {
    category: "Business intelligence",
    title: "Data analytics",
    description:
      "Turn business information into clearer, more confident decisions.",
    image: "/images/services/data-analytics.webp",
    imageAlt: "Glowing blue glass bars visualizing data and business growth",
  },
  {
    category: "Enterprise systems",
    title: "Custom software",
    description:
      "Purpose-built applications designed around your business needs.",
    image: "/images/services/custom-software.webp",
    imageAlt: "Connected global technology infrastructure centered around a digital globe",
  },
];

function ServiceShowcaseCard({
  service,
}: {
  service: (typeof services)[number];
}) {
  return (
    <article
      className="group relative aspect-[4/5] w-[82vw] max-w-[360px] shrink-0 snap-start overflow-hidden rounded-[22px] border border-[#E1E8EF] bg-white shadow-[0_8px_30px_rgba(17,24,39,0.06)] outline-none transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(22,133,232,0.16)] focus-visible:ring-2 focus-visible:ring-[#1685E8] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F2F8FE] motion-reduce:transition-none sm:w-auto sm:max-w-none"
      tabIndex={0}
    >
      <Image
        alt={service.imageAlt}
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045] group-focus-within:scale-[1.045] motion-reduce:transition-none"
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        src={service.image}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-white via-white/55 to-transparent opacity-95"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#DDF3F0]/95 via-[#D6EAFC]/55 to-white/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 motion-reduce:transition-none"
      />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#1685E8] sm:text-sm">
          {service.category}
        </p>
        <div className="flex items-end justify-between gap-2">
          <h3 className="m-0 max-w-[68%] text-xl font-semibold leading-tight tracking-[-0.03em] text-[#111827] sm:text-2xl">
            {service.title}
          </h3>
          <Link
            aria-label={`View ${service.title} services`}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 pb-0.5 text-sm font-semibold text-[#1685E8] transition-colors hover:text-[#0564C7] lg:min-h-0"
            href="/services"
          >
            View services
            <svg
              aria-hidden="true"
              className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]"
              viewBox="0 0 16 16"
            >
              <path d="M3 8h9M8 4l4 4-4 4" />
            </svg>
          </Link>
        </div>
        <p className="m-0 max-h-0 translate-y-2 overflow-hidden text-sm leading-6 text-[#64748B] opacity-0 transition-all duration-300 ease-out group-hover:mt-3 group-hover:max-h-24 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:mt-3 group-focus-within:max-h-24 group-focus-within:translate-y-0 group-focus-within:opacity-100 sm:text-base sm:leading-7 motion-reduce:transition-none">
          {service.description}
        </p>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/70 transition-colors duration-300 group-hover:ring-[#1685E8]/35 group-focus-within:ring-[#1685E8]/35"
      />
    </article>
  );
}

export default function Home() {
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
                  <Link
                    className="inline-flex min-h-11 w-full min-w-0 max-w-full items-center justify-center gap-1.5 border-0 bg-transparent px-0 text-sm font-medium text-[#087BEE] transition focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] lg:min-h-12 lg:w-fit lg:gap-2 lg:rounded-full lg:border lg:bg-white/55 lg:px-4 lg:font-semibold lg:hover:bg-white/90"
                    href="/about"
                  >
                    Learn More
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
                  </Link>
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

        <ClientLogoTicker />
        <AboutSection />
        <TeamIntro />

        <HomeProductsShowcase />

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
          <div className="editorial-reveal relative mx-auto grid max-w-[1440px] gap-8 px-5 pt-8 pb-6 sm:px-8 sm:pt-10 sm:pb-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-12 lg:pt-12 lg:pb-10 lg:px-10 xl:pt-14 xl:pb-12">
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
                <Link
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#1685E8] transition-colors hover:text-[#0875D1] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1685E8]"
                  href="/services"
                >
                  Explore our services
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]"
                    viewBox="0 0 16 16"
                  >
                    <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
                  </svg>
                </Link>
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

        <section
          aria-labelledby="services-heading"
          className="w-full"
          id="services"
        >
          <div className="mx-auto max-w-[1240px] px-5 pb-12 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-10 lg:pb-16 lg:pt-10">
            <div className="mx-auto mb-8 max-w-3xl text-center sm:mb-10">
              <div className="mb-3 sm:mb-4">
                <h2
                  className="m-0 w-full text-[2.25rem] font-bold tracking-[-0.04em] text-[#111827] sm:text-[2.75rem]"
                  id="services-heading"
                >
                  <span className={serviceLetterStyles.visuallyHidden}>
                    Our Services
                  </span>
                  <ServiceHeadingVisual />
                </h2>
              </div>
            </div>

            <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:p-0 lg:grid-cols-3 lg:gap-6">
              {services.map((service) => (
                <ServiceShowcaseCard key={service.title} service={service} />
              ))}
            </div>
          </div>
        </section>

        <LatestInsights />

        <TestimonialsShowcase items={homeTestimonials} />

        <HomeFaq />

        <CtaSection />
      </main>

      <Footer />
    </>
  );
}
