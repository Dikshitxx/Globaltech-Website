"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const slides = [
  {
    src: "/images/image.png",
    alt: "GlobalTech office building beneath a blue sky",
    title: "GlobalTech office",
    description: "Technology and business support in one place.",
    position: "object-[62%_45%]",
  },
  {
    src: "/images/hero/hero-technology.jpg",
    alt: "Connected technology infrastructure surrounding a digital globe",
    title: "Business software",
    description: "Clear dashboards for everyday decisions.",
    position: "object-[50%_48%]",
  },
  {
    src: "/images/hero/herodata.jpg",
    alt: "3D cloud infrastructure with white server racks",
    title: "Cloud and IT infrastructure",
    description: "The systems that keep teams connected.",
    position: "object-[35%_50%]",
  },
];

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
              className={`hero-carousel__image object-contain lg:object-fill ${slides[previousSlide].position}`}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              src={slides[previousSlide].src}
            />
          )}
          <Image
            key={activeSlide}
            alt={slides[activeSlide].alt}
            className={`hero-carousel__image object-contain lg:object-fill ${slides[activeSlide].position} ${isTransitioning ? "hero-carousel__image--revealing" : ""}`}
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
          <p className="m-0 text-xs font-semibold text-[#087BEE]">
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
