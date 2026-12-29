"use client";

export default function AppError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col justify-center px-6 py-20 text-center">
      <h1 className="text-3xl font-semibold text-[#111827]">We couldn’t load this page.</h1>
      <p className="mt-3 text-[#64748B]">Please try again. If the problem continues, return to the homepage and try later.</p>
      <button
        className="mx-auto mt-7 inline-flex min-h-11 items-center rounded-full bg-[#087BEE] px-5 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]"
        onClick={retry}
        type="button"
      >
        Try again
      </button>
    </main>
  );
}
