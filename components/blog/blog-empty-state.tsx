import Link from "next/link";

export function BlogEmptyState({
  title,
  description,
  searchActive = false,
  onClear,
}: {
  title: string;
  description: string;
  searchActive?: boolean;
  onClear?: () => void;
}) {
  return (
    <div className="relative isolate overflow-hidden rounded-[24px] border border-[#DCE7F3] bg-white/80 px-6 py-9 shadow-[0_10px_34px_rgba(15,39,70,0.045)] sm:px-9 sm:py-11">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full border border-[#1685E8]/10 sm:right-8"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-5 -top-12 h-40 w-40 rounded-full border border-[#1685E8]/10 sm:right-16"
      />
      <div className="relative max-w-2xl">
        <span className="mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-[#EEF5FF] text-[#087BEE]">
          <svg
            aria-hidden="true"
            className="h-5 w-5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]"
            viewBox="0 0 24 24"
          >
            <path d="M5 4.75h9.5L19 9.25v10A1.75 1.75 0 0 1 17.25 21h-12A1.75 1.75 0 0 1 3.5 19.25v-12A2.5 2.5 0 0 1 6 4.75Z" />
            <path d="M14 5v5h5M7.5 14h7M7.5 17h5" />
          </svg>
        </span>
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-[#1685E8]">
          GlobalTech editorial
        </p>
        <h2 className="mb-2 text-xl font-semibold tracking-[-0.03em] text-[#111827] sm:text-2xl">
          {title}
        </h2>
        <p className="mb-0 max-w-xl text-sm leading-6 text-[#64748B] sm:text-base sm:leading-7">
          {description}
        </p>
        {searchActive && onClear ? (
          <button
            className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-full border border-[#C7DDF8] bg-white px-4 text-sm font-semibold text-[#087BEE] transition-colors hover:bg-[#EEF5FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] lg:min-h-10"
            onClick={onClear}
            type="button"
          >
            Clear search and filters
          </button>
        ) : (
          <Link
            className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#087BEE] transition-colors hover:text-[#0564C7] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] lg:min-h-10"
            href="/"
          >
            Back to GlobalTech home
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </div>
  );
}
