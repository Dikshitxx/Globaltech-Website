import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/layout/footer";

export const metadata: Metadata = {
  title: "About GlobalTech Nepal | Company Overview",
  description:
    "Discover GlobalTech Nepal's story, cloud and business software solutions, and the people and principles behind its work.",
};

const companyStrengths = [
  {
    number: "01",
    title: "Solutions shaped around customers",
    description:
      "GlobalTech describes its service approach as responsive to customer needs, with solutions designed to support each organisation's goals.",
  },
  {
    number: "02",
    title: "A connected technology group",
    description:
      "Business development, ERP, software, systems, networking and cloud computing come together across the company's work.",
  },
  {
    number: "03",
    title: "Cloud with recovery in mind",
    description:
      "Cloud services are supported by a secured data centre and protected disaster recovery, according to GlobalTech.",
  },
];

export default function AboutPage() {
  return (
    <>
      <main className="min-w-0 flex-1">
        <section
          aria-labelledby="about-heading"
          className="relative isolate overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-32 -top-44 h-[34rem] w-[34rem] rounded-full border border-[#1685E8]/10 sm:right-[8%]"
          />
          <div className="relative mx-auto grid max-w-[1240px] gap-9 px-5 pb-14 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14 lg:px-10 lg:pb-24 lg:pt-16">
            <div className="relative z-10 max-w-[660px]">
              <p className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#087BEE]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#22B8CF]" />
                GlobalTech Nepal · Company overview
              </p>
              <h1
                className="m-0 text-[clamp(2.8rem,6.3vw,5.75rem)] font-bold leading-[0.94] tracking-[-0.065em] text-[#111827]"
                id="about-heading"
              >
                Technology partners for organisations that want to grow.
              </h1>
              <p className="mb-0 mt-6 max-w-[590px] text-base leading-7 text-[#52647D] sm:text-lg sm:leading-8">
                GlobalTech brings cloud services, business software and consulting together to help organisations improve the way they work. Its story began with cloud-based accounting and a wider goal: make software, systems, networking and cloud computing work as one.
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-[560px] lg:justify-self-end">
              <div className="absolute -inset-4 rounded-[42%_28%_38%_24%] bg-[radial-gradient(ellipse_at_center,rgba(147,197,253,0.36),transparent_70%)]" />
              <div className="relative aspect-[4/3] overflow-hidden rounded-[42%_24px_36%_24px] border border-white bg-[#DDEBFA] shadow-[0_28px_75px_rgba(19,69,126,0.18)]">
                <Image
                  alt="A digital globe connected to data centres and business networks"
                  className="object-cover"
                  fill
                  preload
                  sizes="(min-width: 1024px) 44vw, 100vw"
                  src="/images/hero/hero-technology.jpg"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-tr from-[#0F2746]/25 via-transparent to-white/20" />
              </div>
              <div className="absolute -bottom-4 left-2 flex items-center gap-3 rounded-2xl border border-white/90 bg-white/95 px-4 py-3 shadow-[0_14px_40px_rgba(15,39,70,0.14)] sm:bottom-5 sm:-left-7">
                <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-xl bg-[#EAF3FF] text-[#087BEE]">
                  <svg className="h-5 w-5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]" viewBox="0 0 24 24">
                    <path d="M4 7.5h16M7 4v7m10-7v7M5 12.5h14a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Z" />
                    <path d="M8 16.5h.01M12 16.5h.01M16 16.5h.01" />
                  </svg>
                </span>
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#64748B]">One connected approach</span>
                  <span className="mt-0.5 block text-sm font-semibold text-[#0F172A]">Software · systems · cloud</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="GlobalTech in numbers" className="border-y border-[#DCE9F7] bg-white/75">
          <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-y-7 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-4 lg:px-10">
            {[
              ["15+", "years of experience"],
              ["11", "products"],
              ["85", "clients"],
              ["9", "services"],
            ].map(([value, label]) => (
              <div className="lg:border-l lg:border-[#DCE9F7] lg:pl-8 first:lg:border-0 first:lg:pl-0" key={label}>
                <p className="m-0 text-3xl font-bold tracking-[-0.05em] text-[#111827] sm:text-4xl">
                  {value}
                </p>
                <p className="mb-0 mt-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#64748B] sm:text-sm">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="story-heading" className="relative isolate overflow-hidden">
          <div className="mx-auto grid max-w-[1240px] gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-14 lg:px-10 lg:py-28">
            <div className="relative order-2 min-h-[220px] sm:min-h-[290px] lg:order-1 lg:min-h-[370px]">
              <div aria-hidden="true" className="absolute inset-4 rounded-[36%_22px_30%_22px] bg-[#EAF3FF]" />
              <Image
                alt="GlobalTech's connected software, cloud and security services"
                className="relative z-10 h-auto w-full object-contain drop-shadow-[0_24px_30px_rgba(15,39,70,0.12)]"
                height={619}
                sizes="(min-width: 1024px) 48vw, 100vw"
                src="/images/services/services-ecosystem.webp"
                width={1100}
              />
              <div className="absolute bottom-1 right-0 rounded-2xl border border-[#DCE9F7] bg-white/95 px-4 py-3 shadow-[0_12px_32px_rgba(15,39,70,0.1)] sm:bottom-3 sm:right-4">
                <p className="m-0 text-sm font-semibold text-[#0F172A] lg:text-xs">One-step technology solutions</p>
                <p className="m-0 mt-1 text-sm text-[#64748B] lg:text-[11px]">Built around customer needs</p>
              </div>
            </div>

            <div className="order-1 max-w-[600px] lg:order-2">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#087BEE]">01 · Our story</p>
              <h2 className="m-0 text-[clamp(2.15rem,4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.055em] text-[#111827]" id="story-heading">
                From ambitious professionals to a technology group.
              </h2>
              <p className="mb-0 mt-5 text-base leading-7 text-[#52647D] sm:text-lg sm:leading-8">
                Founded by professionals with experience in business development, ERP, software development, systems and networking, GlobalTech set out to bring those disciplines into one place. Today, that work includes Organization Management Software (OMS), customized ERP, networking and cloud computing—shaped around the needs of each customer.
              </p>
              <p className="mb-0 mt-4 text-sm leading-6 text-[#64748B] sm:text-base sm:leading-7">
                The company also offers professional accounting training and business consulting on demand, connecting technology with the everyday decisions behind business growth.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="approach-heading" className="relative isolate overflow-hidden bg-[#0F2746] text-white">
          <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-40 h-[30rem] w-[30rem] rounded-full border border-white/10" />
          <div className="relative mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
            <div className="max-w-[760px]">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#8EDBFF]">02 · How we work</p>
              <h2 className="m-0 text-[clamp(2.2rem,4.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.055em]" id="approach-heading">
                Start with the business need. Then connect the right technology.
              </h2>
              <p className="mb-0 mt-5 max-w-[670px] text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
                GlobalTech brings services and products together with a customer-focused approach. That means looking at the work to be done, choosing practical tools for the need, and keeping reliability and recovery in view as systems grow.
              </p>
            </div>

            <div className="mt-10 grid gap-3 md:grid-cols-3 md:gap-4 lg:mt-14">
              {companyStrengths.map((strength) => (
                <article className="rounded-[20px] border border-white/10 bg-white/[0.045] p-5 sm:p-6" key={strength.number}>
                  <p className="m-0 text-sm font-semibold tracking-[0.1em] text-[#8EDBFF]">{strength.number}</p>
                  <h3 className="mb-2 mt-5 text-lg font-semibold tracking-[-0.025em] sm:text-xl">{strength.title}</h3>
                  <p className="m-0 text-sm leading-6 text-white/65 sm:text-[15px]">{strength.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="mission-vision-heading" className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <div className="mb-8 max-w-[680px] sm:mb-10">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#087BEE]">03 · Our direction</p>
            <h2 className="m-0 text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.02] tracking-[-0.05em] text-[#111827]" id="mission-vision-heading">
              A clear purpose for the work ahead.
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            <article className="relative overflow-hidden rounded-[24px] border border-[#DCE9F7] bg-white/80 p-6 shadow-[0_14px_42px_rgba(15,39,70,0.05)] sm:p-8">
              <span aria-hidden="true" className="absolute -right-8 -top-10 h-36 w-36 rounded-full border border-[#1685E8]/15" />
              <p className="relative m-0 text-xs font-bold uppercase tracking-[0.14em] text-[#087BEE]">Our mission</p>
              <p className="relative mb-0 mt-4 max-w-[540px] text-xl font-semibold leading-8 tracking-[-0.03em] text-[#111827] sm:text-2xl sm:leading-9">
                Bring software, systems, networking and cloud together in practical solutions shaped to each customer&apos;s needs.
              </p>
            </article>
            <article className="relative overflow-hidden rounded-[24px] border border-[#CFE3FA] bg-[#EAF3FF] p-6 sm:p-8">
              <span aria-hidden="true" className="absolute -bottom-14 -right-10 h-44 w-44 rounded-full border border-[#1685E8]/15" />
              <p className="relative m-0 text-xs font-bold uppercase tracking-[0.14em] text-[#087BEE]">Our vision</p>
              <p className="relative mb-0 mt-4 max-w-[540px] text-xl font-semibold leading-8 tracking-[-0.03em] text-[#111827] sm:text-2xl sm:leading-9">
                Help organisations grow with confidence through accessible cloud technology and business systems that work in sync.
              </p>
            </article>
          </div>
        </section>

        <section aria-labelledby="meet-team-heading" className="px-5 pb-16 sm:px-8 sm:pb-20 lg:px-10 lg:pb-24">
          <div className="relative mx-auto grid max-w-[1240px] overflow-hidden rounded-[28px] bg-[#EAF3FF] lg:min-h-[330px] lg:grid-cols-[1fr_0.9fr]">
            <div className="relative z-10 flex flex-col items-start justify-center px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#087BEE]">The people behind the work</p>
              <h2 className="m-0 max-w-[600px] text-[clamp(2rem,4vw,3.35rem)] font-bold leading-[1.02] tracking-[-0.05em] text-[#111827]" id="meet-team-heading">
                Technology is a team effort.
              </h2>
              <p className="mb-6 mt-4 max-w-[570px] text-base leading-7 text-[#52647D]">
                GlobalTech describes its team experience across business development, ERP, software, accounting, systems and networking. Get to know the people connected to that work.
              </p>
              <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#087BEE] px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]" href="/about/team">
                Meet Our Team
                <svg aria-hidden="true" className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]" viewBox="0 0 16 16">
                  <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
                </svg>
              </Link>
            </div>
            <div aria-hidden="true" className="relative hidden min-h-[300px] overflow-hidden lg:block">
              <div className="absolute right-[7%] top-[6%] h-[86%] w-[78%] rounded-[50%] bg-[radial-gradient(ellipse_at_center,#D3E8FF_0%,#EDF5FF_60%,transparent_72%)]" />
              <svg className="absolute inset-0 h-full w-full" fill="none" viewBox="0 0 520 330">
                <path d="M135 95 242 158M381 82 274 151M362 272 266 185" stroke="#8CBDEB" strokeDasharray="4 7" strokeLinecap="round" strokeWidth="2" />
                <circle cx="135" cy="95" r="5" fill="#1685E8" />
                <circle cx="381" cy="82" r="5" fill="#22B8CF" />
                <circle cx="362" cy="272" r="5" fill="#1685E8" />
              </svg>
              <div className="absolute left-1/2 top-1/2 grid h-32 w-32 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white bg-white/85 shadow-[0_16px_48px_rgba(15,39,70,0.12)] backdrop-blur">
                <div className="grid h-20 w-20 place-items-center rounded-full bg-[#0F2746] text-[#8EDBFF]">
                  <svg className="h-10 w-10 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]" viewBox="0 0 32 32">
                    <circle cx="12" cy="11" r="4" />
                    <path d="M4.5 26v-2a7.5 7.5 0 0 1 15 0v2h-15Zm16-10.5a4 4 0 1 0-1.5-7.7M22 19a6 6 0 0 1 5.5 6v1" />
                  </svg>
                </div>
              </div>
              <div className="absolute left-3 top-7 rounded-2xl border border-white/90 bg-white/95 px-4 py-3 shadow-[0_12px_32px_rgba(15,39,70,0.1)]">
                <p className="m-0 text-[10px] font-bold uppercase tracking-[0.12em] text-[#087BEE]">Business &amp; ERP</p>
              </div>
              <div className="absolute right-0 top-6 rounded-2xl border border-white/10 bg-[#0F2746] px-4 py-3 text-white shadow-[0_12px_32px_rgba(15,39,70,0.18)]">
                <p className="m-0 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8EDBFF]">Software</p>
              </div>
              <div className="absolute bottom-5 right-8 rounded-2xl border border-white/90 bg-white/95 px-4 py-3 shadow-[0_12px_32px_rgba(15,39,70,0.1)]">
                <p className="m-0 text-[10px] font-bold uppercase tracking-[0.12em] text-[#087BEE]">Systems &amp; networking</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
