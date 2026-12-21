"use client";

import { useEffect, useState } from "react";

type Heading = {
  id: string;
  text: string;
  level: 2 | 3;
};

export default function ArticleTableOfContents({
  headings,
}: {
  headings: Heading[];
}) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");

  useEffect(() => {
    const sections = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((section): section is HTMLElement => section !== null);

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top);

        if (visibleSections[0]) setActiveId(visibleSections[0].target.id);
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: [0, 1] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [headings]);

  return (
    <nav
      aria-label="Table of contents"
      className="rounded-[20px] border border-[#DCE7F3] bg-white/80 p-5 shadow-[0_8px_24px_rgba(15,39,70,0.04)]"
    >
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.13em] text-[#334155]">
        On this page
      </p>
      <ol className="m-0 grid gap-1.5 p-0">
        {headings.map((heading) => (
          <li
            className={`list-none ${heading.level === 3 ? "pl-3" : ""}`}
            key={heading.id}
          >
            <a
              aria-current={activeId === heading.id ? "location" : undefined}
              className={`flex min-h-11 items-center rounded-lg px-2.5 py-2 text-[13px] leading-5 transition-colors hover:bg-[#F3F8FE] hover:text-[#087BEE] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#087BEE] lg:block lg:min-h-0 ${
                activeId === heading.id
                  ? "bg-[#EEF5FF] font-semibold text-[#087BEE]"
                  : "text-[#64748B]"
              }`}
              href={`#${heading.id}`}
              onClick={() => setActiveId(heading.id)}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
