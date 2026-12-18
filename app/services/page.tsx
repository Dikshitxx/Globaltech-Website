import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/footer";
import ServicesShowcase from "@/components/services-showcase";

export const metadata: Metadata = {
  title: "Services | GlobalTech",
  description:
    "Explore GlobalTech's managed IT, software, cybersecurity, cloud, analytics and custom software services.",
};

export default function ServicesPage() {
  return (
    <>
      <main className="min-w-0 flex-1 bg-[#FBFDFF]">
        <section
          aria-labelledby="services-page-heading"
          className="bg-gradient-to-br from-[#F8FBFF] via-[#EEF5FF] to-[#F7FAFE]"
        >
          <div className="mx-auto max-w-[1240px] px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-16 lg:px-10 lg:pb-24 lg:pt-20">
            <header className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#1685E8]">
                What we do
              </p>
              <h1
                className="mb-4 text-4xl font-bold leading-tight tracking-[-0.045em] text-[#111827] sm:text-5xl"
                id="services-page-heading"
              >
                Technology that moves your business forward
              </h1>
              <p className="m-0 text-base leading-7 text-[#64748B] sm:text-lg">
                Practical technology and dependable support for the way your team works.
              </p>
            </header>

            <ServicesShowcase />
          </div>
        </section>

        <section className="px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
          <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-6 rounded-[24px] border border-[#E1E8EF] bg-[#EEF5FF] px-6 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-9">
            <div className="max-w-2xl">
              <h2 className="mb-2 text-2xl font-bold tracking-[-0.035em] text-[#111827] sm:text-3xl">
                Let&apos;s make technology work for you.
              </h2>
              <p className="m-0 text-base leading-7 text-[#64748B]">
                Talk with our team about what your business needs next.
              </p>
            </div>
            <Link
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#087BEE] px-5 text-sm font-semibold text-white no-underline transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE]"
              href="/#contact"
            >
              Contact our team
              <svg
                aria-hidden="true"
                className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]"
                viewBox="0 0 16 16"
              >
                <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
              </svg>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
