"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

type ShowcaseService = {
  slug: string;
  title: string;
  category?: string | null;
  description?: string | null;
  chips?: string[] | null;
  image?: string | null;
  imageAlt?: string | null;
  href?: string | null;
};

export default function ServicesShowcase({ services }: { services: ShowcaseService[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [contentVisible, setContentVisible] = useState(true);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const previewRef = useRef<HTMLDivElement>(null);
  const selectedIndex = services.length ? Math.min(activeIndex, services.length - 1) : 0;
  const activeService = services[selectedIndex];
  const activeTabId = activeService ? `service-tab-${activeService.slug}` : undefined;

  const selectService = (index: number) => {
    if (index === activeIndex) return;

    setContentVisible(false);
    setActiveIndex(index);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setContentVisible(true));
    });
  };

  const selectFromClick = (index: number) => {
    selectService(index);

    if (window.matchMedia("(max-width: 639px)").matches) {
      const preview = previewRef.current;
      if (!preview) return;

      const bounds = preview.getBoundingClientRect();
      if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
        const prefersReducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        preview.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    }
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex = index;

    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % services.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + services.length) % services.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = services.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    selectService(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  if (!activeService) {
    return (
      <p
        className="m-0 rounded-2xl border border-[#E1E8EF] bg-[#F8FBFF] px-5 py-6 text-sm leading-6 text-[#64748B]"
        role="status"
      >
        No services are currently available.
      </p>
    );
  }

  const activeCategory = activeService.category?.trim();
  const activeDescription = activeService.description?.trim();
  const activeHref = activeService.href?.trim() || `/services/${activeService.slug}`;
  const activeChips = Array.isArray(activeService.chips)
    ? activeService.chips.filter((chip) => chip.trim())
    : [];

  return (
    <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-8">
      <div
        aria-label="Choose a service"
        className="order-2 grid min-w-0 grid-cols-1 sm:grid-cols-2 lg:order-1 lg:max-h-[calc(100svh_-_14rem)] lg:grid-cols-1 lg:overflow-x-hidden lg:overflow-y-auto lg:overscroll-contain lg:pr-2"
        role="tablist"
      >
        {services.map((service, index) => {
          const isActive = index === selectedIndex;
          const category = service.category?.trim();

          return (
            <button
              aria-controls="service-preview"
              aria-selected={isActive}
              className={`group relative flex min-w-0 items-start justify-between gap-3 border-b border-[#E1E8EF] px-4 py-4 text-left outline-none transition-[color,transform] duration-200 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#087BEE] motion-reduce:transition-none lg:px-5 ${
                isActive
                  ? "translate-x-1 text-[#111827]"
                  : "text-[#64748B] hover:text-[#111827]"
              }`}
              id={`service-tab-${service.slug}`}
              key={service.slug}
              onClick={() => selectFromClick(index)}
              onFocus={() => selectService(index)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              onMouseEnter={() => selectService(index)}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              role="tab"
              tabIndex={isActive ? 0 : -1}
              type="button"
            >
              <span
                aria-hidden="true"
                className={`absolute bottom-4 left-0 top-4 w-[3px] rounded-full bg-[#1685E8] transition-opacity duration-200 motion-reduce:transition-none ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
              />
              <span className="min-w-0 text-xl font-semibold leading-tight tracking-[-0.035em] [overflow-wrap:anywhere] sm:text-[21px] lg:text-[25px] xl:text-[30px]">
                {service.title}
              </span>
              {category && (
                <span
                  className={`mt-0.5 max-w-[42%] shrink-0 whitespace-normal break-words rounded-full bg-[#D6EAFC] px-3 py-1.5 text-right text-[11px] font-semibold leading-tight text-[#1685E8] transition-opacity duration-200 motion-reduce:transition-none ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {category}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        aria-labelledby={activeTabId}
        className="group relative order-1 min-h-[380px] min-w-0 scroll-mt-24 overflow-hidden rounded-[30px] border border-[#E1E8EF] bg-[#EEF5FF] shadow-[0_8px_30px_rgba(17,24,39,0.06)] sm:min-h-[440px] lg:order-2 lg:min-h-[520px]"
        id="service-preview"
        ref={previewRef}
        role="tabpanel"
      >
        {services.map((service, index) => {
          const isActive = index === selectedIndex;
          const image = service.image?.trim();
          const imageAlt = service.imageAlt?.trim() || service.title;

          return (
            <div
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-350 ease-out motion-reduce:transition-none ${
                isActive ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
              key={service.slug}
            >
              {image && (
                <Image
                  alt={imageAlt}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
                  fetchPriority={index === 0 ? "high" : "auto"}
                  height={1500}
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes="(min-width: 1024px) 56vw, (min-width: 640px) 92vw, calc(100vw - 40px)"
                  src={image}
                  width={1200}
                />
              )}
            </div>
          );
        })}

        <div
          aria-live="polite"
          className={`absolute inset-x-4 bottom-4 flex max-h-[calc(100%_-_2rem)] flex-col overflow-y-auto rounded-[22px] border border-white/75 bg-white/88 p-4 shadow-[0_8px_30px_rgba(17,24,39,0.10)] backdrop-blur-xl transition-[opacity,transform] duration-300 ease-out sm:inset-x-5 sm:bottom-5 sm:p-5 motion-reduce:transition-none ${
            contentVisible
              ? "translate-y-0 opacity-100"
              : "translate-y-1 opacity-0"
          }`}
          key={activeService.slug}
        >
          <div>
            {activeCategory && (
              <span className="inline-flex rounded-full bg-[#D6EAFC] px-3 py-1 text-xs font-semibold text-[#1685E8]">
                {activeCategory}
              </span>
            )}
            <h2 className="mb-1.5 mt-2 text-xl font-semibold leading-tight tracking-[-0.03em] text-[#111827] sm:text-2xl">
              {activeService.title}
            </h2>
            {activeDescription && (
              <p className="m-0 text-sm leading-5 text-[#64748B] sm:text-base sm:leading-6">
                {activeDescription}
              </p>
            )}
            {activeChips.length > 0 && (
              <ul
                aria-label={`${activeService.title} features`}
                className="mt-3 flex flex-wrap gap-2 p-0"
              >
                {activeChips.map((chip) => (
                  <li
                    className="list-none rounded-full border border-[#E1E8EF] bg-white/75 px-2.5 py-1 text-xs font-medium text-[#64748B]"
                    key={`${activeService.slug}-${chip}`}
                  >
                    {chip}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link
            className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[#087BEE] px-4 text-sm font-semibold text-white no-underline transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] lg:min-h-10"
            href={activeHref}
            prefetch={false}
          >
            Learn more
            <svg
              aria-hidden="true"
              className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7] transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
              viewBox="0 0 16 16"
            >
              <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}
