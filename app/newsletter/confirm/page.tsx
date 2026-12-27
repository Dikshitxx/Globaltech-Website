import type { Metadata } from "next";
import Footer from "@/components/layout/footer";
import NewsletterTokenAction from "@/components/newsletter/NewsletterTokenAction";

export const metadata: Metadata = {
  title: "Confirm newsletter subscription | GlobalTech",
  description: "Confirm your GlobalTech newsletter subscription.",
};

export default async function NewsletterConfirmPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";
  return (
    <>
      <main className="min-w-0 flex-1 bg-[#F8FBFF] px-5 py-16 sm:px-8 lg:px-10">
        <section aria-labelledby="newsletter-confirm-heading" className="mx-auto max-w-2xl rounded-2xl border border-[#DCE7F3] bg-white p-6 shadow-[0_12px_36px_rgba(15,39,70,0.06)] sm:p-9">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#087BEE]">Newsletter</p>
          <h1 className="mb-3 mt-0 text-3xl font-bold tracking-[-0.035em] text-[#111827]" id="newsletter-confirm-heading">Confirm your subscription</h1>
          <p className="mb-6 mt-0 leading-7 text-[#52647D]">Confirm your email to receive GlobalTech newsletter updates. This link can be used once and expires after 24 hours.</p>
          <NewsletterTokenAction action="confirm" token={token} />
        </section>
      </main>
      <Footer />
    </>
  );
}
