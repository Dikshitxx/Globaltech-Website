"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const slides = [
  {
    src: "/images/newheroimage.png",
    alt: "GlobalTech office building beneath a blue sky",
    title: "GlobalTech office",
    description: "Technology and business support in one place.",
    position: "object-center",
    fit: "object-cover",
  },
  {
    src: "/images/insideoffice.png",
    alt: "GlobalTech employees working inside the office",
    title: "Inside GlobalTech",
    description: "Clear dashboards for everyday decisions.",
    position: "object-center",
    fit: "object-cover",
  },
  {
    src: "/images/softwareSupport.png",
    alt: "GlobalTech staff helping a customer with software support",
    title: "Software support",
    description: "Friendly support to keep your team moving.",
    position: "object-center",
    fit: "object-cover",
  },
];

function SlideIcon({ title }: { title: string }) {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {title === "GlobalTech office" && <><path d="M4 20h16M6 20V7l6-3 6 3v13M9 10h.01M15 10h.01M9 13h.01M15 13h.01M10 20v-4h4v4" /><path d="M18 9h2v11" /></>}
      {title === "Inside GlobalTech" && <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0M14 14a4.5 4.5 0 0 1 6.5 4" /></>}
      {title === "Software support" && <><path d="M4 13v-2a8 8 0 0 1 16 0v2" /><path d="M4 13h3v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 1-2ZM20 13h-3v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-1-2ZM17 19a5 5 0 0 1-5 3h-1" /></>}
    </svg>
  );
}

export default function HeroCarousel() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [previousSlide, setPreviousSlide] = useState<number | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Restart the five-second wait after each slide and while the pointer is away.
  useEffect(() => {
    if (isPaused) return;

    const interval = window.setInterval(() => {
      setPreviousSlide(activeSlide);
      setActiveSlide((activeSlide + 1) % slides.length);
      setIsTransitioning(true);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [activeSlide, isPaused]);

  // Keep the outgoing image underneath until the curved reveal has finished.
  useEffect(() => {
    if (!isTransitioning) return;

    const timeout = window.setTimeout(() => setIsTransitioning(false), 950);
    return () => window.clearTimeout(timeout);
  }, [activeSlide, isTransitioning]);

  const showSlide = (index: number) => {
    if (index === activeSlide) return;

    setPreviousSlide(activeSlide);
    setActiveSlide(index);
    setIsTransitioning(true);
  };

  return (
    <div
      aria-label="Featured GlobalTech images"
      className="relative mx-auto mt-5 w-full min-w-0 max-w-full px-5 lg:mt-12 lg:aspect-auto lg:min-h-[600px] lg:max-w-none lg:px-0"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
    >
      <figure className="relative m-0 flex flex-col gap-2 lg:absolute lg:inset-0 lg:block">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/80 bg-[#D7E9FA] shadow-[0_22px_55px_rgba(28,75,125,0.14)] lg:absolute lg:inset-0 lg:aspect-auto lg:rounded-[36%_24px_24px_36%_/_50%_24px_24px_50%]">
          {isTransitioning && previousSlide !== null && (
            <Image
              alt=""
              aria-hidden="true"
              className={`hero-carousel__image ${slides[previousSlide].fit} ${slides[previousSlide].position}`}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              src={slides[previousSlide].src}
            />
          )}
          <Image
            key={activeSlide}
            alt={slides[activeSlide].alt}
            className={`hero-carousel__image ${slides[activeSlide].fit} ${slides[activeSlide].position} ${isTransitioning ? "hero-carousel__image--revealing" : ""}`}
            fill
            preload={activeSlide === 0}
            sizes="(min-width: 1024px) 50vw, 100vw"
            src={slides[activeSlide].src}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F2746]/20 via-transparent to-white/10"
          />
        </div>

        <figcaption className="relative z-20 w-full rounded-2xl border border-white/70 bg-white/85 px-4 py-3 shadow-[0_8px_30px_rgba(15,23,42,0.12)] backdrop-blur-md lg:absolute lg:right-4 lg:bottom-6 lg:top-auto lg:w-auto lg:max-w-[calc(100%-2rem)]">
          <p className="m-0 flex items-center gap-1.5 text-xs font-semibold text-[#087BEE]">
            <SlideIcon title={slides[activeSlide].title} />
            {slides[activeSlide].title}
          </p>
          <p className="m-0 mt-0.5 text-sm leading-5 text-[#314765] lg:text-xs">
            {slides[activeSlide].description}
          </p>
        </figcaption>
      </figure>

      <div
        aria-label="Select a slide"
        className="relative z-30 mx-auto mt-1 flex w-fit items-center gap-2 lg:absolute lg:bottom-6 lg:left-1/2 lg:mt-0 lg:-translate-x-1/2"
        role="group"
      >
        {slides.map((slide, index) => (
          <button
            key={slide.title}
            aria-label={`Show slide ${index + 1}: ${slide.title}`}
            aria-pressed={activeSlide === index}
            className="grid h-11 w-11 place-items-center rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#087BEE] lg:h-7 lg:w-7"
            onClick={() => showSlide(index)}
            type="button"
          >
            <span
              aria-hidden="true"
              className={`block rounded-full transition-all duration-200 ${activeSlide === index ? "h-3 w-3 bg-[#087BEE]" : "h-2.5 w-2.5 bg-[#AFC4E0] hover:bg-[#6F9FE0]"}`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
