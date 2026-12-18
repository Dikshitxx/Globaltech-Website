import Link from "next/link";
import Footer from "@/components/footer";
import HeroCarousel from "@/components/hero-carousel";
import ClientLogoTicker from "@/components/client-logo-ticker";

type ServiceIconName =
  | "managed"
  | "software"
  | "security"
  | "cloud"
  | "analytics"
  | "custom";

const services: {
  title: string;
  description: string;
  icon: ServiceIconName;
}[] = [
  {
    title: "Managed IT services",
    description:
      "Reliable day-to-day support to keep your business running smoothly.",
    icon: "managed",
  },
  {
    title: "Software development",
    description:
      "Thoughtful digital products built around the way your team works.",
    icon: "software",
  },
  {
    title: "Cybersecurity solutions",
    description:
      "Practical protection for your data, devices, and people.",
    icon: "security",
  },
  {
    title: "Cloud integration",
    description:
      "Connect your tools and teams with secure, flexible cloud services.",
    icon: "cloud",
  },
  {
    title: "Data analytics",
    description:
      "Turn business information into clearer, more confident decisions.",
    icon: "analytics",
  },
  {
    title: "Custom software",
    description:
      "Purpose-built applications designed around your business needs.",
    icon: "custom",
  },
];

function ServiceIcon({ name }: { name: ServiceIconName }) {
  return (
    <svg
      aria-hidden="true"
      className="h-6 w-6 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.6]"
      viewBox="0 0 24 24"
    >
      {name === "managed" ? (
        <>
          <rect x="3.5" y="4.5" width="13" height="5" rx="1" />
          <rect x="3.5" y="14.5" width="13" height="5" rx="1" />
          <path d="M7 7h.01M7 17h.01m9.5-9h4m-4 10h4m-2-3v-4m-2 2h4" />
        </>
      ) : name === "software" ? (
        <>
          <rect x="3.5" y="4" width="12" height="15" rx="2" />
          <path d="M7 8h5m-5 4 2-2-2-2m4 8H8m8-7h4v11h-7" />
        </>
      ) : name === "security" ? (
        <>
          <path d="m12 3 8 3v5.5c0 4.7-3.3 7.8-8 9.5-4.7-1.7-8-4.8-8-9.5V6l8-3Z" />
          <path d="m8.5 11.5 2.3 2.3 4.8-5" />
        </>
      ) : name === "cloud" ? (
        <>
          <path d="M7.5 18h9a4.5 4.5 0 0 0 .4-9 6 6 0 0 0-11.5.8A4.1 4.1 0 0 0 7.5 18Z" />
          <path d="m9 14 2 2 4-4" />
        </>
      ) : name === "analytics" ? (
        <>
          <path d="M4 20V11m5 9V5m5 15v-7m5 7V8M2 20h20" />
          <path d="m4 8 5-4 5 5 5-6" />
        </>
      ) : (
        <>
          <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H20v12.5a1.5 1.5 0 0 1-1.5 1.5H4V5.5Z" />
          <path d="M4 18v2h14m-9-11 2 2-2 2m4 0h2" />
        </>
      )}
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <main className="w-full min-w-0 flex-1">
        <section
          aria-labelledby="home-heading"
          className="relative isolate mx-auto w-full max-w-[1440px] overflow-hidden bg-gradient-to-br from-[#F8FBFF] via-[#EEF5FF] to-[#F7FAFE]"
          id="home"
        >
          <div className="relative z-10 grid w-full min-w-0 grid-cols-1 md:grid-cols-2 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="flex min-w-0 w-full flex-col justify-center px-5 pb-3 pt-24 sm:px-8 sm:pb-5 sm:pt-28 md:min-h-[460px] md:pb-8 md:pl-[clamp(24px,4vw,48px)] md:pr-3 md:pt-24 lg:min-h-[600px] lg:pb-10 lg:pl-[clamp(48px,5.5vw,80px)] lg:pr-6">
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
                  className="mb-4 text-[clamp(2.2rem,4.2vw,3.85rem)] font-bold leading-[1.04] tracking-[-0.05em] text-[#0F172A]"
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

                <div className="flex flex-wrap items-center gap-2 sm:gap-3 md:gap-2 lg:gap-3">
                  <Link
                    className="inline-flex min-h-12 w-fit min-w-0 max-w-full items-center justify-center gap-2 rounded-full bg-[#087BEE] px-4 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(8,123,238,0.2)] transition hover:-translate-y-0.5 hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]"
                    href="#services"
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
                    className="inline-flex min-h-12 w-fit min-w-0 max-w-full items-center justify-center gap-2 rounded-full border border-[#087BEE] bg-white/55 px-4 text-sm font-semibold text-[#087BEE] transition hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]"
                    href="/about"
                  >
                    Learn More
                    <svg
                      aria-hidden="true"
                      className="h-7 w-7 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]"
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

        <section
          aria-labelledby="services-heading"
          className="w-full border-t border-[#E7EEF7] bg-gradient-to-br from-[#F8FBFF] via-[#EEF5FF] to-[#F7FAFE]"
          id="services"
        >
          <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
            <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
              <div className="mb-3 flex items-center justify-center gap-5 sm:gap-7">
                <span aria-hidden="true" className="h-px w-12 bg-[#C8D9EF] sm:w-28" />
                <h2
                  className="m-0 text-3xl font-bold tracking-[-0.04em] text-[#0F172A] sm:text-4xl"
                  id="services-heading"
                >
                  Our Services
                </h2>
                <span aria-hidden="true" className="h-px w-12 bg-[#C8D9EF] sm:w-28" />
              </div>
              <p className="m-0 text-base leading-7 text-[#526A8E] sm:text-lg">
                Technology solutions for modern businesses.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:auto-rows-fr lg:grid-cols-4 lg:gap-6">
              {[services[0]].map((service) => (
                <article
                  className="flex min-h-[220px] flex-col items-start rounded-[22px] border border-[#E1EAF4] bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.035)] sm:p-7"
                  key={service.title}
                >
                  <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-[#D6EAFC] text-[#087BEE]">
                    <ServiceIcon name={service.icon} />
                  </span>
                  <h3 className="mb-3 text-xl font-semibold tracking-[-0.02em] text-[#0F172A]">
                    {service.title}
                  </h3>
                  <p className="m-0 text-base leading-7 text-[#52647D]">
                    {service.description}
                  </p>
                </article>
              ))}

              <div
                aria-hidden="true"
                className="relative order-first col-span-2 min-h-[220px] overflow-hidden rounded-[22px] border border-[#D7E7F8] bg-gradient-to-br from-[#EAF3FF] via-[#DCEBFA] to-[#D6EAFC] sm:order-none"
              >
                <svg aria-hidden="true" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 680 300">
                  <defs>
                    <linearGradient id="main-services-wave" x1="0" x2="1" y1="0" y2="1">
                      <stop offset="0" stopColor="white" stopOpacity=".86" />
                      <stop offset="1" stopColor="#CFE4FA" stopOpacity=".35" />
                    </linearGradient>
                  </defs>
                  <path d="M-25 225C55 77 163 16 273 54c103 36 85 169 183 177 86 7 110-139 250-173v110c-96 5-116 106-227 111-148 6-135-148-232-156-71-6-127 51-171 177Z" fill="url(#main-services-wave)" />
                  <path d="M60 250C125 145 194 82 270 97c83 16 78 135 162 147 84 12 124-83 226-124" fill="none" stroke="white" strokeLinecap="round" strokeOpacity=".85" strokeWidth="12" />
                </svg>
              </div>

              {services.slice(1).map((service) => (
                <article
                  className="flex min-h-[220px] flex-col items-start rounded-[22px] border border-[#E1EAF4] bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.035)] sm:p-7"
                  key={service.title}
                >
                  <span className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-[#D6EAFC] text-[#087BEE]">
                    <ServiceIcon name={service.icon} />
                  </span>
                  <h3 className="mb-3 text-xl font-semibold tracking-[-0.02em] text-[#0F172A]">
                    {service.title}
                  </h3>
                  <p className="m-0 text-base leading-7 text-[#52647D]">
                    {service.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          className="w-full bg-blue-800 px-6 py-14 text-center text-white"
          id="contact"
        >
          <h2 className="mb-3 text-3xl font-bold">Ready to get started?</h2>
          <p className="mb-6">Let&apos;s talk about how we can help your business.</p>
          <a
            className="inline-block rounded bg-white px-6 py-3 font-semibold text-blue-800 transition-colors hover:bg-blue-50"
            href="mailto:hello@globaltech.com"
          >
            Contact us
          </a>
        </section>
      </main>

      <Footer />
    </>
  );
}
