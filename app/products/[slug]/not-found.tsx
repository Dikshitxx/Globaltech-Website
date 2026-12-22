import Link from "next/link";
import Footer from "@/components/layout/footer";

export default function ProductNotFound() {
  return (
    <>
      <main className="mx-auto flex w-full max-w-[1240px] flex-1 items-center px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <section className="relative isolate w-full overflow-hidden rounded-[28px] border border-[#DCE7F3] bg-white/80 px-6 py-12 shadow-[0_12px_38px_rgba(15,39,70,0.05)] sm:px-10 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-28 h-64 w-64 rounded-full border border-[#1685E8]/10"
          />
          <div className="relative max-w-2xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#1685E8]">
              404 · Product not found
            </p>
            <h1 className="mb-3 text-3xl font-semibold tracking-[-0.045em] text-[#111827] sm:text-4xl">
              This product isn&apos;t available.
            </h1>
            <p className="mb-6 text-base leading-7 text-[#64748B]">
              It may have moved, or the link may be out of date. Browse the
              GlobalTech product range to find another solution.
            </p>
            <Link
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#087BEE] px-5 text-sm font-semibold text-white no-underline transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
              href="/products"
            >
              Browse products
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
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
