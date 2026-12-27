"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent, type TransitionEvent } from "react";
import { TestimonialCard } from "@/components/sections/testimonials/testimonial-card";
import type { ClientReview, HomeTestimonial } from "@/data/client-reviews";
import { useGlobeSync } from "./useGlobeSync";
import "./globe-popup.css";
import pageStyles from "@/components/sections/testimonials/testimonials.module.css";
import styles from "./TestimonialsShowcase.module.css";

const TestimonialGlobe = dynamic(() => import("./TestimonialGlobe"), {
  ssr: false,
  loading: () => <div aria-label="Loading client globe" className={styles.globeLoading} role="status" />,
});

function wrapIndex(index: number, length: number) {
  return ((index % length) + length) % length;
}

function ArrowIcon({ previous = false }: { previous?: boolean }) {
  return (
    <svg aria-hidden="true" className={styles.arrowIcon} fill="none" viewBox="0 0 20 20">
      {previous ? <path d="m5 12 5-5 5 5" /> : <path d="m5 8 5 5 5-5" />}
    </svg>
  );
}

export default function TestimonialsShowcase({ items }: { items: HomeTestimonial[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const sliderViewportRef = useRef<HTMLDivElement>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const touchStart = useRef<number | null>(null);
  const previousActive = useRef(0);
  const [rows, setRows] = useState(2);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [sliderCardHeight, setSliderCardHeight] = useState(229);
  const [trackPosition, setTrackPosition] = useState(2);
  const [trackTransitionEnabled, setTrackTransitionEnabled] = useState(true);
  const { active, userMode, select, setPaused } = useGlobeSync(items.length, 4000, 10000, false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { threshold: 0 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "420px 0px", threshold: 0 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const updateVisibility = () => setTabVisible(document.visibilityState === "visible");
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    setPaused(!visible || !tabVisible);
  }, [setPaused, tabVisible, visible]);

  useEffect(() => {
    const viewport = sliderViewportRef.current;
    if (!viewport) return;
    const observer = new ResizeObserver(([entry]) => {
      const currentRows = window.matchMedia("(min-width: 1024px)").matches ? 2 : 1;
      setSliderCardHeight(Math.max(140, (entry.contentRect.height - (currentRows - 1) * 12) / currentRows));
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [rows]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const updateRows = () => {
      const nextRows = media.matches ? 2 : 1;
      setRows(nextRows);
      const viewport = sliderViewportRef.current;
      if (viewport) {
        const gap = nextRows === 2 ? 12 : 0;
        setSliderCardHeight(Math.max(140, (viewport.clientHeight - gap) / nextRows));
      }
    };
    updateRows();
    media.addEventListener("change", updateRows);
    return () => media.removeEventListener("change", updateRows);
  }, []);

  useEffect(() => {
    if (active === previousActive.current) return;
    const previous = previousActive.current;
    let delta = active - previous;
    if (previous === items.length - 1 && active === 0) delta = 1;
    else if (previous === 0 && active === items.length - 1) delta = -1;
    setTrackPosition((position) => position + delta);
    previousActive.current = active;
  }, [active, items.length]);

  const selectAt = (index: number) => {
    const next = wrapIndex(index, items.length);
    if (reducedMotion) {
      setTrackTransitionEnabled(false);
      setTrackPosition(next + 2);
      previousActive.current = next;
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => setTrackTransitionEnabled(true)));
    }
    select(next);
  };

  const moveOne = (direction: -1 | 1) => selectAt(active + direction);

  const handleTrackTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== "transform") return;
    if (trackPosition < 2 || trackPosition > items.length + 1) {
      setTrackTransitionEnabled(false);
      setTrackPosition(active + 2);
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => setTrackTransitionEnabled(true)));
    }
  };

  const handleGlobePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointerStart.current = { x: event.clientX, y: event.clientY };
  };

  const handleGlobePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.hypot(dx, dy) <= 35) return;
    const direction = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
    moveOne(direction < 0 ? 1 : -1);
  };

  if (!items.length) return null;

  const trackItems = [...items.slice(-2), ...items, ...items.slice(0, 2)];

  return (
    <section
      aria-labelledby="home-testimonials-heading"
      className={`${pageStyles.homeSection} ${styles.homeSection}`}
      id="testimonials"
      ref={sectionRef}
    >
      <div className={pageStyles.container}>
        <div className={`${pageStyles.homeIntro} ${styles.homeIntro}`}>
          <div>
            <p className={`${pageStyles.eyebrow} ${styles.mobileIntroCopy}`}>Client stories</p>
            <p className={`${pageStyles.eyebrow} ${styles.desktopEyebrow}`}>
              <svg aria-hidden="true" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 14.1 2.35 8.67a3.62 3.62 0 0 1 5.12-5.12L8 4.08l.53-.53a3.62 3.62 0 0 1 5.12 5.12L8 14.1Z" />
              </svg>
              KIND WORDS FROM OUR CLIENTS
            </p>
            <h2 className={pageStyles.homeHeading} id="home-testimonials-heading">
              <span className={styles.mobileIntroCopy}>Connecting Across the Globe</span>
              <span className={styles.desktopIntroCopy}>
                Trusted by Teams, <span>Across the Globe</span>
              </span>
            </h2>
            <p className={`${pageStyles.homeDescription} ${styles.mobileIntroCopy}`}>
              Thoughtful technology starts with listening. Here&apos;s what our client
              partners have to say about working with GlobalTech.
            </p>
            <p className={`${pageStyles.homeDescription} ${styles.desktopIntroCopy} ${styles.desktopDescription}`}>
              Real stories from the people we build with. Clear thinking, reliable delivery and technology that fits.
            </p>
            {items.some((item) => item.sample) && (
              <p className={pageStyles.sampleNotice}>
                <span aria-hidden="true" className={pageStyles.sampleDot} />
                Sample content for layout preview
              </p>
            )}
          </div>
        </div>

        <div className={styles.layout}>
          <div
            aria-label="Interactive client globe"
            className={styles.globePanel}
            onPointerCancel={() => { pointerStart.current = null; }}
            onPointerDown={handleGlobePointerDown}
            onPointerUp={handleGlobePointerUp}
            role="group"
          >
            {near && (
              <TestimonialGlobe
                activeIndex={active}
                clients={items}
                dotsUrl="/geo/globe-dots.json"
                userMode={userMode}
              />
            )}
          </div>

          <div className={styles.desktopSlider}>
            <div
              aria-label="Client testimonial cards"
              className={styles.sliderViewport}
              onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }}
              onTouchEnd={(event) => {
                const start = touchStart.current;
                const end = event.changedTouches[0]?.clientX;
                touchStart.current = null;
                if (start === null || end === undefined || Math.abs(end - start) < 45) return;
                moveOne(end < start ? 1 : -1);
              }}
              ref={sliderViewportRef}
            >
              <div
                className={styles.sliderTrack}
                onTransitionEnd={handleTrackTransitionEnd}
                style={{
                  transform: `translateY(-${trackPosition * (sliderCardHeight + 12)}px)`,
                  transition: trackTransitionEnabled ? undefined : "none",
                }}
              >
                {trackItems.map((item, trackIndex) => {
                  const dataIndex = wrapIndex(trackIndex - 2, items.length);
                  const review = item as HomeTestimonial;
                  const cardReview: ClientReview = {
                    id: review.id,
                    quote: review.quote,
                    clientName: review.name,
                    position: review.role,
                    company: review.organisation,
                    avatarUrl: review.avatarUrl,
                  };
                  const isInViewport = trackIndex >= trackPosition && trackIndex < trackPosition + rows;
                  return (
                    <div
                      aria-hidden={!isInViewport}
                      className={styles.sliderItem}
                      key={`${item.id}-${trackIndex}`}
                      style={{ height: sliderCardHeight }}
                    >
                      <TestimonialCard
                        active={active === dataIndex}
                        cardClassName={`${styles.reviewCard} ${active === dataIndex ? styles.activeReviewCard : ""}`}
                        index={dataIndex}
                        onSelect={() => selectAt(dataIndex)}
                        review={cardReview}
                        showIndex={false}
                        tabIndex={isInViewport ? 0 : -1}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {items.length > 1 && (
              <div aria-label="Testimonial slider controls" className={styles.sliderControls}>
                <button aria-label="Previous testimonial" className={styles.carouselButton} onClick={() => moveOne(-1)} type="button">
                  <ArrowIcon previous />
                </button>
                <div aria-label="Choose a testimonial" className={styles.sliderDots}>
                  {items.map((item, index) => (
                    <button
                      aria-label={`Show testimonial ${index + 1} of ${items.length}`}
                      aria-pressed={active === index}
                      className={`${styles.sliderDot} ${active === index ? styles.activeSliderDot : ""}`}
                      key={item.id}
                      onClick={() => selectAt(index)}
                      type="button"
                    />
                  ))}
                </div>
                <button aria-label="Next testimonial" className={styles.carouselButton} onClick={() => moveOne(1)} type="button">
                  <ArrowIcon />
                </button>
              </div>
            )}
          </div>

          <div className={styles.mobileControls}>
            <button aria-label="Previous testimonial" className={styles.carouselButton} onClick={() => moveOne(-1)} type="button">
              <ArrowIcon previous />
            </button>
            <span aria-live="polite" className={styles.carouselPosition}>
              {wrapIndex(active, items.length) + 1} of {items.length}
            </span>
            <button aria-label="Next testimonial" className={styles.carouselButton} onClick={() => moveOne(1)} type="button">
              <ArrowIcon />
            </button>
          </div>
        </div>

        <div className={`${pageStyles.homeAction} ${styles.homeAction}`}>
          <Link className={`${pageStyles.textLink} ${styles.viewAllButton}`} href="/testimonials">
            View All Testimonials
            <svg
              aria-hidden="true"
              className={`${pageStyles.actionArrow} ${styles.viewAllArrow}`}
              fill="none"
              viewBox="0 0 16 16"
            >
              <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
