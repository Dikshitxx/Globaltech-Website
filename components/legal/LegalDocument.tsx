import type { ReactNode } from "react";

type LegalSection = {
  id: string;
  title: string;
  content: ReactNode;
};

export default function LegalDocument({
  title,
  intro,
  updatedAt,
  sections,
}: {
  title: string;
  intro: string;
  updatedAt: string;
  sections: LegalSection[];
}) {
  return (
    <main className="min-w-0 flex-1 bg-[#F8FBFF] px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
      <div className="mx-auto max-w-[920px]">
        <header className="mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#087BEE]">GlobalTech policies</p>
          <h1 className="mb-4 mt-0 text-3xl font-bold leading-tight tracking-[-0.04em] text-[#111827] sm:text-4xl">{title}</h1>
          <p className="mb-3 mt-0 max-w-3xl text-base leading-7 text-[#52647D]">{intro}</p>
          <p className="m-0 text-sm text-[#64748B]">Last updated: {updatedAt}</p>
        </header>

        <aside className="mb-8 rounded-xl border border-[#EBCB79] bg-[#FFF9E9] px-4 py-3 text-sm leading-6 text-[#5C4B20]" role="note">
          Draft for company review. This page is not legal advice and does not confirm legal compliance. Items marked <strong>[TO CONFIRM]</strong> need review before publication.
        </aside>

        <nav aria-label="Table of contents" className="mb-9 rounded-2xl border border-[#DCE7F3] bg-white p-5 sm:p-7">
          <h2 className="mb-3 mt-0 text-lg font-bold text-[#111827]">On this page</h2>
          <ol className="m-0 grid list-decimal gap-x-8 gap-y-2 pl-5 text-sm leading-6 text-[#52647D] sm:grid-cols-2">
            {sections.map((section) => (
              <li key={section.id}>
                <a className="underline decoration-[#C1D5EC] underline-offset-2 hover:text-[#087BEE] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]" href={`#${section.id}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="rounded-2xl border border-[#DCE7F3] bg-white px-5 py-2 shadow-[0_12px_36px_rgba(15,39,70,0.04)] sm:px-8">
          {sections.map((section, index) => (
            <section aria-labelledby={`${section.id}-heading`} className="border-b border-[#E7EEF7] py-6 last:border-b-0" id={section.id} key={section.id}>
              <h2 className="mb-3 mt-0 text-xl font-bold tracking-[-0.025em] text-[#111827]" id={`${section.id}-heading`}>{index + 1}. {section.title}</h2>
              <div className="space-y-3 text-sm leading-7 text-[#43536A] [&_a]:text-[#087BEE] [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_p]:m-0 [&_ul]:list-disc">{section.content}</div>
            </section>
          ))}
        </article>
      </div>
    </main>
  );
}
