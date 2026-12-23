"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import s from "./about-section.module.css";

const ABOUT = {
  eyebrow: "About GlobalTech",
  lines: ["Technology partners", "for organisations"],
  highlight: "ready to grow.",
  description:
    "From cloud-based accounting and custom ERP to systems and networking, we bring practical technology together around the way your organisation works.",
  image: "/about-section%20new.png",
  imageAlt: "GlobalTech workspace with a laptop and cloud, software, support and security icons",
  location: "Teku, Kathmandu",
  hours: "Sun to Fri, 10 AM to 6 PM",
  mapsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=27.6975665%2C85.304631",
  primary: { label: "Discover our story", href: "/about" },
};

const d = (v: string) => ({ "--d": v }) as CSSProperties;

function useInView<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(frame);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`h-4 w-4 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Count({
  to,
  run,
  delay = 0,
}: {
  to: number;
  run: boolean;
  delay?: number;
}) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => setN(to));
      return () => cancelAnimationFrame(frame);
    }
    let raf = 0;
    let t0: number | null = null;
    const tick = (t: number) => {
      if (t0 === null) t0 = t;
      const p = Math.min((t - t0) / 1100, 1);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    const timer = setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [run, to, delay]);
  return <>{n}</>;
}

function AboutBlock() {
  const [ref, inView] = useInView<HTMLElement>(0.2);

  return (
    <section
      ref={ref}
      className={`${s.root} ${inView ? s.in : ""} relative overflow-hidden pb-3 pt-20 md:pb-4 md:pt-28`}
    >
      <div className={`${s.aboutLayout} mx-auto grid max-w-6xl items-center gap-12 px-5 lg:px-6 md:grid-cols-[1.05fr_1fr] md:gap-16`}>
        {/* COLLAGE */}
        <div className={`${s.collage} relative mx-auto h-[410px] w-full max-w-[540px] md:h-[510px]`}>
          <div
            className={`${s.clip} ${s.photo} group absolute left-0 top-0 h-[88%] w-[80%] overflow-hidden rounded-[110px_20px_130px_20px] border border-slate-200 bg-slate-100 md:left-[-34%] md:w-[114%]`}
            style={d(".1s")}
          >
            <Image
              src={ABOUT.image}
              alt={ABOUT.imageAlt}
              fill
              sizes="(min-width: 1024px) 620px, (min-width: 768px) 92vw, 90vw"
              className="scale-100 object-cover transition-transform duration-700 group-hover:scale-[1.035]"
            />
          </div>

          <div
            className={`${s.pop} ${s.mapCard} absolute bottom-0 right-0 w-[56%] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5`}
            style={d(".7s")}
          >
            <svg
              viewBox="0 0 220 110"
              className={`${s.mapIllustration} block h-auto w-full bg-[#eef4fc]`}
              role="img"
              aria-label={`Map showing the GlobalTech office in ${ABOUT.location}`}
            >
              <path d="M0 78 C50 60 90 92 140 70 S200 58 220 66" fill="none" stroke="#dbeafe" strokeWidth="12" />
              <g stroke="#d5dfec" strokeWidth="1" fill="none">
                <path d="M0 30H220M0 52H220M0 96H220" />
                <path d="M40 0V110M92 0V110M150 0V110M196 0V110" />
              </g>
              <path
                className={s.route}
                pathLength={1}
                d="M8 100 L40 96 L40 52 L92 52 L92 30 L150 30 L150 52"
                fill="none"
                stroke="#1a7aff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle className={s.ring} cx="150" cy="52" r="10" fill="none" stroke="#1a7aff" strokeWidth="1.5" />
              <ellipse cx="150" cy="53" rx="6" ry="2" fill="#94a3b8" opacity="0.5" />
              <g className={s.pinG}>
                <path d="M150 52c-8-9-10-12-10-17a10 10 0 1 1 20 0c0 5-2 8-10 17z" fill="#1a7aff" />
                <circle cx="150" cy="35" r="3.5" fill="#fff" />
              </g>
            </svg>
            <div className={`${s.locationContent} px-3 pb-3 pt-2`}>
              <span aria-hidden="true" className={s.locationPin}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
                  <circle cx="12" cy="10" r="2.4" />
                </svg>
              </span>
              <span className={s.locationText}>
                <p className="text-sm font-semibold text-[#0b1530]">{ABOUT.location}</p>
                <p className={`${s.officeHours} mb-1.5 text-xs text-slate-500`}>{ABOUT.hours}</p>
              </span>
              <a
                aria-label="Get directions"
                href={ABOUT.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${s.directionsLink} inline-flex items-center gap-1 text-xs font-semibold text-[#1a7aff] transition-all hover:gap-2 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a7aff]`}
              >
                <span className={s.directionsText}>Get directions</span>
                <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </a>
            </div>
          </div>

          <div
            className={`${s.pop} ${s.badge} absolute -left-1 bottom-[8%] flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-white shadow-lg shadow-slate-900/10 md:h-28 md:w-28`}
            style={d(".95s")}
            aria-hidden
          >
            <Image
              alt=""
              className="h-20 w-20 rounded-full bg-white p-1 object-contain md:h-24 md:w-24"
              height={112}
              src="/images/globaltech-symbol.png"
              width={112}
            />
          </div>

        </div>

        {/* TEXT */}
        <div className={s.textContent}>
          <div className={s.aboutIntro}>
            <div className={`${s.rv} ${s.aboutEyebrow} mb-3 inline-flex items-center gap-3 text-sm font-bold uppercase tracking-[0.14em] text-[#1a7aff]`} style={d(".05s")}>
              <span className={`${s.eyebrowIcon} relative block h-10 w-10 shrink-0 overflow-hidden rounded-full border border-blue-100 bg-white shadow-sm [&_img]:h-full [&_img]:w-full [&_img]:object-contain [&_img]:p-1`}>
                <Image alt="" height={112} src="/images/globaltech-symbol.png" width={112} />
              </span>
              <span>{ABOUT.eyebrow}</span>
            </div>

            <h2 className="text-[clamp(2rem,4.2vw,3.25rem)] font-extrabold leading-[1.08] tracking-tight text-[#0b1530]">
              {ABOUT.lines.map((line, i) => (
                <span key={line} className={s.ln} style={d(`${0.1 + i * 0.12}s`)}>
                  <span style={d(`${0.1 + i * 0.12}s`)}>{line}</span>
                </span>
              ))}
              <span className={s.ln} style={d(`${0.1 + ABOUT.lines.length * 0.12}s`)}>
                <span className="text-[#1a7aff}" style={d(`${0.1 + ABOUT.lines.length * 0.12}s`)}>
                  {ABOUT.highlight}
                </span>
              </span>
            </h2>
          </div>

          <p className={`${s.rv} ${s.aboutDescription} mt-5 max-w-md text-base leading-relaxed text-slate-500`} style={d(".5s")}>
            {ABOUT.description}
          </p>

          <div className={`${s.aboutStats} mt-7 grid max-w-md grid-cols-3 gap-4`}>
            <div className={`${s.rv} border-t border-slate-200 pt-3`} style={d(".65s")}>
              <p className="text-3xl font-bold text-[#0b1530]"><Count to={9} run={inView} delay={650} /></p>
              <p className={`${s.statLabel} text-sm text-slate-500`}>Services</p>
            </div>
            <div className={`${s.rv} border-t border-slate-200 pt-3`} style={d(".75s")}>
              <p className="text-3xl font-bold text-[#0b1530]"><Count to={7} run={inView} delay={750} /></p>
              <p className={`${s.statLabel} text-sm text-slate-500`}>Products</p>
            </div>
            <div className={`${s.rv} ${s.replyStat} border-t border-slate-200 pt-3`} style={d(".85s")}>
              <p className={`${s.replyMetric} text-3xl font-bold text-[#0b1530]`}>
                <Count to={1} run={inView} delay={850} /> <span className="text-base font-medium text-slate-500">day</span>
              </p>
              <p className={`${s.statLabel} text-sm text-slate-500`}>
                <span className={s.desktopReplyLabel}>Typical reply</span>
                <span className={s.mobileReplyLabel}>Typical reply in 1 day</span>
              </p>
            </div>
          </div>

          <div className={`${s.rv} ${s.aboutAction} mt-8`} style={d("1s")}>
            <Link
              href={ABOUT.primary.href}
              className={`${s.storyLink} inline-flex items-center gap-2 rounded-full bg-[#1a7aff] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-[#1668d9]`}
            >
              {ABOUT.primary.label}
              <Arrow />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AboutSection() {
  return <AboutBlock />;
}
