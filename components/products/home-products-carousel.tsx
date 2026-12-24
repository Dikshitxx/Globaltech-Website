"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ProductSlug } from "@/data/products.data";

type CarouselProduct = {
  id: string;
  slug: ProductSlug;
  name: string;
  category: string;
  tagline: string;
  shortDescription: string;
  image: {
    src: string;
    alt: string;
  };
};

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      className={`h-4 w-4 fill-none stroke-current ${
        direction === "left" ? "rotate-180" : ""
      }`}
      viewBox="0 0 16 16"
    >
      <path
        d="M2.5 8h10m-4.5-4.5L12.5 8 8 12.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

export default function HomeProductsCarousel({
  products,
  headerAddon,
}: {
  products: CarouselProduct[];
  headerAddon?: ReactNode;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [isAtStart, setIsAtStart] = useState(true);
  const [isAtEnd, setIsAtEnd] = useState(true);

  const updateScrollState = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    setIsAtStart(viewport.scrollLeft <= 1);
    setIsAtEnd(
      viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 1,
    );
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(updateScrollState);
    const viewport = viewportRef.current;
    viewport?.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      window.cancelAnimationFrame(frame);
      viewport?.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState]);

  const scrollOneCard = (direction: -1 | 1) => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const firstSlide = track?.querySelector<HTMLElement>("[data-carousel-slide]");
    if (!viewport || !track || !firstSlide) return;

    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
    viewport.scrollBy({
      left: direction * (firstSlide.getBoundingClientRect().width + gap),
      behavior,
    });
  };

  return (
    <div>
      <header className="mb-6 sm:mb-8 lg:mb-6 lg:flex lg:items-end lg:justify-between lg:gap-8">
        <div className="mx-auto max-w-3xl text-center lg:mx-0 lg:max-w-[620px] lg:text-left">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8] sm:text-sm lg:mb-2 lg:text-[10px] lg:tracking-[0.22em]">
            Our Products
          </p>
          <h2
            className="mb-4 text-[30px] font-semibold leading-[1.06] tracking-[-0.055em] text-[#111827] sm:text-[clamp(2rem,4.2vw,3.5rem)] lg:mb-0 lg:text-[clamp(2.25rem,3.2vw,3.15rem)] lg:font-extrabold lg:leading-[1.04] lg:tracking-[-0.06em]"
            id="home-products-heading"
          >
            <span className="lg:block">Technology that moves</span>{" "}
            <span className="lg:block">
              your <span className="lg:text-[#087BEE]">business forward.</span>
            </span>
          </h2>
          <Link
            className="mx-auto mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#087BEE] px-5 text-sm font-semibold text-white no-underline shadow-[0_10px_24px_rgba(8,123,238,0.18)] transition-[background-color,transform,box-shadow] hover:-translate-y-0.5 hover:bg-[#0564C7] hover:shadow-[0_14px_30px_rgba(8,123,238,0.24)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none lg:hidden"
            href="/products"
          >
            View all products
            <ArrowIcon direction="right" />
          </Link>
          <p className="m-0 text-base leading-7 text-[#64748B] sm:text-lg sm:leading-8 lg:hidden">
            Explore powerful software solutions designed to simplify operations,
            improve productivity and help businesses grow.
          </p>
        </div>

        <div className="hidden items-center justify-end gap-3 lg:flex">
          <button
            aria-label="Show previous products"
            className="grid h-11 w-11 place-items-center rounded-full border border-[#D5E0EB] bg-white text-[#52647D] transition-colors hover:border-[#AFCBED] hover:text-[#087BEE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#D5E0EB] disabled:hover:text-[#52647D]"
            disabled={isAtStart}
            onClick={() => scrollOneCard(-1)}
            type="button"
          >
            <ArrowIcon direction="left" />
          </button>
          <button
            aria-label="Show next products"
            className="grid h-11 w-11 place-items-center rounded-full border border-[#D5E0EB] bg-white text-[#52647D] transition-colors hover:border-[#AFCBED] hover:text-[#087BEE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#D5E0EB] disabled:hover:text-[#52647D] lg:border-[#087BEE] lg:bg-[#087BEE] lg:text-white lg:hover:border-[#0564C7] lg:hover:bg-[#0564C7] lg:hover:text-white"
            disabled={isAtEnd}
            onClick={() => scrollOneCard(1)}
            type="button"
          >
            <ArrowIcon direction="right" />
          </button>
          <Link
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#087BEE] px-5 text-sm font-semibold text-white no-underline shadow-[0_10px_24px_rgba(8,123,238,0.18)] transition-[background-color,transform,box-shadow] hover:-translate-y-0.5 hover:bg-[#0564C7] hover:shadow-[0_14px_30px_rgba(8,123,238,0.24)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none lg:inline-flex"
            href="/products"
          >
            View all products
            <ArrowIcon direction="right" />
          </Link>
        </div>
      </header>

      {headerAddon}

      <div
        aria-label="GlobalTech products"
        className="min-w-0 overflow-x-auto overscroll-x-contain scroll-smooth snap-x snap-mandatory touch-pan-x motion-reduce:scroll-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        ref={viewportRef}
        role="region"
      >
        <div className="relative flex w-full items-stretch gap-4 lg:gap-5" ref={trackRef}>
          {products.map((product) => (
            <article
              className="group flex h-full shrink-0 basis-[calc(100%-2.5rem)] snap-start flex-col overflow-hidden rounded-[18px] border border-[#DCE7F3] bg-white sm:basis-[calc(50%-0.5rem)] lg:basis-[calc((100%_-_60px)/4)] lg:rounded-[24px] lg:shadow-[0_12px_30px_rgba(8,123,238,0.08)] lg:transition-[transform,border-color,box-shadow] lg:duration-300 lg:hover:-translate-y-1 lg:hover:border-[#87B7EC] lg:hover:shadow-[0_18px_40px_rgba(8,123,238,0.14)] lg:focus-within:-translate-y-1 lg:focus-within:border-[#87B7EC] lg:focus-within:shadow-[0_18px_40px_rgba(8,123,238,0.14)] motion-reduce:transition-none motion-reduce:lg:hover:translate-y-0 motion-reduce:lg:focus-within:translate-y-0"
              data-carousel-slide
              key={product.id}
            >
              <div className="relative aspect-[1.4/1] w-full overflow-hidden border-b border-[#E7EEF6] bg-[radial-gradient(ellipse_at_50%_45%,#ffffff_0%,#f1f7fe_82%)] lg:mx-3 lg:mt-3 lg:h-[180px] lg:aspect-auto lg:w-auto lg:rounded-2xl lg:border-0 lg:bg-[#F0F6FD]">
                <Image
                  alt={product.image.alt}
                  className="object-contain p-5 transition-transform duration-500 group-hover:scale-[1.035] motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:p-6 lg:p-4"
                  fill
                  unoptimized={/^https:\/\//i.test(product.image.src)}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  src={product.image.src}
                />
                <span className="absolute left-4 top-4 z-10 rounded-full border border-white/90 bg-white/90 px-3 py-1 text-[11px] font-semibold tracking-[0.02em] text-[#44617E] shadow-sm lg:hidden">
                  {product.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6 lg:p-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#1685E8] lg:hidden">
                  {product.tagline}
                </p>
                <p className="mb-2 hidden text-[11px] font-bold uppercase tracking-[0.12em] text-[#1685E8] lg:block">
                  {product.category}
                </p>
                <h3 className="mb-2 text-xl font-semibold leading-tight tracking-[-0.035em] text-[#111827] lg:text-[19px]">
                  {product.name}
                </h3>
                <p className="mb-5 text-sm leading-6 text-[#64748B] lg:line-clamp-2 lg:text-[14px]">
                  {product.shortDescription}
                </p>
                <Link
                  aria-label={`Explore ${product.name}`}
                  className="group/link mt-auto inline-flex min-h-11 w-fit items-center gap-2 text-sm font-semibold text-[#087BEE] no-underline transition-colors hover:text-[#0564C7] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] lg:text-[13px]"
                  href={`/products/${product.slug}`}
                >
                  <span className="lg:hidden">Explore Product</span>
                  <span className="hidden lg:inline">Explore product</span>
                  <svg
                    aria-hidden="true"
                    className="h-4 w-4 fill-none stroke-current transition-transform group-hover/link:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/link:translate-x-0 lg:group-hover:translate-x-1 lg:group-focus-within:translate-x-1 motion-reduce:lg:group-hover:translate-x-0 motion-reduce:lg:group-focus-within:translate-x-0"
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
            </article>
          ))}
        </div>
      </div>
      <div className="mt-4 flex justify-center gap-3 lg:hidden">
        <button
          aria-label="Show previous products"
          className="grid h-11 w-11 place-items-center rounded-full border border-[#D5E0EB] bg-white text-[#52647D] transition-colors hover:border-[#AFCBED] hover:text-[#087BEE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#D5E0EB] disabled:hover:text-[#52647D]"
          disabled={isAtStart}
          onClick={() => scrollOneCard(-1)}
          type="button"
        >
          <ArrowIcon direction="left" />
        </button>
        <button
          aria-label="Show next products"
          className="grid h-11 w-11 place-items-center rounded-full border border-[#D5E0EB] bg-white text-[#52647D] transition-colors hover:border-[#AFCBED] hover:text-[#087BEE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[#D5E0EB] disabled:hover:text-[#52647D]"
          disabled={isAtEnd}
          onClick={() => scrollOneCard(1)}
          type="button"
        >
          <ArrowIcon direction="right" />
        </button>
      </div>
    </div>
  );
}
