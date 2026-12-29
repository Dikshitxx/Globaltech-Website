import Link from "next/link";

export const metadata = { title: "Page not found | GlobalTech", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#087BEE]">404</p>
      <h1 className="mt-3 text-3xl font-semibold text-[#111827]">We couldn’t find that page.</h1>
      <p className="mt-3 text-[#64748B]">The link may be out of date, or the page may have moved.</p>
      <Link className="mt-7 inline-flex min-h-11 items-center rounded-full bg-[#087BEE] px-5 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]" href="/">
        Go to homepage
      </Link>
    </main>
  );
}
