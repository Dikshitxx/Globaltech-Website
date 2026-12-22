import Link from "next/link";

type IrdBillingCalloutProps = {
  compact?: boolean;
};

const highlights = [
  "Single or multiple checkout terminals",
  "Audited invoice activity",
];

export default function IrdBillingCallout({
  compact = false,
}: IrdBillingCalloutProps) {
  return (
    <section
      aria-labelledby="ird-billing-heading"
      className={
        compact
          ? "w-full pb-5"
          : "mx-auto max-w-[1240px] px-5 pb-8 sm:px-8 sm:pb-10 lg:px-10"
      }
    >
      <div
        className={`grid rounded-[20px] border border-[#DCE7F3] bg-white shadow-[0_10px_28px_rgba(15,39,70,0.06)] ${
          compact
            ? "gap-4 p-4 sm:p-5 lg:grid-cols-[1.4fr_0.8fr] lg:items-center lg:gap-8"
            : "gap-7 p-6 sm:p-8 lg:grid-cols-[1.4fr_0.8fr] lg:items-center lg:gap-10 lg:p-10"
        }`}
      >
        <div>
          <p
            className={`mb-2 inline-flex items-center gap-2 font-semibold text-[#1685E8] ${
              compact ? "text-xs" : "text-sm"
            }`}
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4 fill-none stroke-current"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 3 19 6v5c0 4.7-2.9 8-7 10-4.1-2-7-5.3-7-10V6l7-3Z"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
              <path
                d="m9 12 2 2 4-4"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
            IRD-certified OMS Nepal billing
          </p>
          <h2
            className={`mb-2 font-semibold leading-tight tracking-[-0.04em] text-[#111827] ${
              compact ? "text-lg sm:text-xl" : "text-2xl sm:text-3xl"
            }`}
            id="ird-billing-heading"
          >
            Inland Revenue Department (IRD) certified tax-invoice billing
          </h2>
          <p
            className={`m-0 max-w-2xl text-[#52647D] ${
              compact
                ? "text-xs leading-5 sm:text-sm"
                : "text-sm leading-6 sm:text-base sm:leading-7"
            }`}
          >
            OMS POS is certified by Nepal&apos;s Inland Revenue Department for
            tax-invoice billing, bringing checkout, inventory, and financial
            accounts together.
          </p>
          {!compact && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#087BEE] px-5 text-sm font-semibold text-white no-underline transition-[background-color,transform] hover:-translate-y-px hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                href="/contact?product=oms-pos#demo"
              >
                Request a demo
              </Link>
              <Link
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#C7DDF8] bg-white px-5 text-sm font-semibold text-[#087BEE] no-underline transition-colors hover:bg-[#F3F8FE] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                href="/products/oms-pos"
              >
                Explore OMS POS
              </Link>
            </div>
          )}
        </div>
        <ul
          className={`m-0 grid p-0 font-medium text-[#35516E] sm:grid-cols-2 lg:grid-cols-1 ${
            compact ? "gap-2.5 text-xs sm:text-sm" : "gap-3 text-sm"
          }`}
        >
          {highlights.map((highlight) => (
            <li className="flex list-none items-start gap-3" key={highlight}>
              <svg
                aria-hidden="true"
                className="mt-0.5 h-5 w-5 shrink-0 fill-none stroke-[#1685E8]"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="9" strokeWidth="1.7" />
                <path
                  d="m8 12 2.5 2.5L16 9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                />
              </svg>
              {highlight}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
