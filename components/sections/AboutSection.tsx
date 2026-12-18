"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import s from "./AboutSection.module.css";

const ABOUT = {
  eyebrow: "About GlobalTech",
  lines: ["Technology partners", "for organisations"],
  highlight: "ready to grow.",
  description:
    "From cloud-based accounting and custom ERP to systems and networking, we bring practical technology together around the way your organisation works.",
  image: "/images/crousel-second-image.png",
  imageAlt: "The GlobalTech office in Kathmandu",
  location: "Teku, Kathmandu",
  hours: "Sun to Fri, 10 AM to 6 PM",
  mapsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=27.6975665%2C85.304631",
  primary: { label: "Discover our story", href: "/about" },
};

const TEAM = {
  eyebrow: "The people behind the work",
  lines: ["Technology is a"],
  highlight: "team effort.",
  description:
    "Our team brings experience across business development, ERP, software, accounting, systems and networking. Get to know the people behind the work.",
  cta: { label: "Meet our team", href: "/about/team" },
  // x and y are percentages inside the diagram box (400 x 300 viewBox)
  nodes: [
    { label: "Business & ERP", x: 27, y: 20 },
    { label: "Software", x: 74, y: 17 },
    { label: "Accounting", x: 27, y: 80 },
    { label: "Systems & networking", x: 64, y: 83 },
  ],
};

const d = (v: string) => ({ "--d": v }) as CSSProperties;

function useInView<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setInView(true);
      return;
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
      setN(to);
      return;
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
      className={`${s.root} ${inView ? s.in : ""} relative overflow-hidden pb-12 pt-20 md:pb-16 md:pt-28`}
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-[1.05fr_1fr] md:gap-16">
        {/* COLLAGE */}
        <div className="relative mx-auto h-[410px] w-full max-w-[540px] md:h-[510px]">
          <div
            className={`${s.clip} group absolute left-0 top-0 h-[88%] w-[80%] overflow-hidden rounded-[110px_20px_130px_20px] border border-slate-200 bg-slate-100 md:left-[-34%] md:w-[114%]`}
            style={d(".1s")}
          >
            <Image
              src={ABOUT.image}
              alt={ABOUT.imageAlt}
              fill
              sizes="(min-width: 768px) 420px, 80vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>

          <div
            className={`${s.pop} absolute bottom-0 right-0 w-[56%] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-900/5`}
            style={d(".7s")}
          >
            <svg
              viewBox="0 0 220 110"
              className="block h-auto w-full bg-[#eef4fc]"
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
            <div className="px-3 pb-3 pt-2">
              <p className="text-sm font-semibold text-[#0b1530]">{ABOUT.location}</p>
              <p className="mb-1.5 text-xs text-slate-500">{ABOUT.hours}</p>
              <a
                aria-label={`Get directions to the GlobalTech office in ${ABOUT.location}`}
                href={ABOUT.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1a7aff] transition-all hover:gap-2 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a7aff]"
              >
                Get directions
                <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17 17 7M8 7h9v9" />
                </svg>
              </a>
            </div>
          </div>

          <div
            className={`${s.pop} absolute -left-1 bottom-[8%] flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-[#1a7aff] text-5xl font-extrabold text-white shadow-lg shadow-blue-600/25 md:h-28 md:w-28 md:text-6xl`}
            style={d(".95s")}
            aria-hidden
          >
            G
          </div>

        </div>

        {/* TEXT */}
        <div>
          <div className={`${s.rv} mb-3 inline-flex items-center gap-3 text-sm font-bold uppercase tracking-[0.14em] text-[#1a7aff]`} style={d(".05s")}>
            <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-full border border-blue-100 bg-white shadow-sm [&_img]:absolute [&_img]:-left-[39px] [&_img]:-top-[22px] [&_img]:h-28 [&_img]:w-28 [&_img]:max-w-none [&_img]:object-contain">
              <Image alt="" height={200} src="/image.png" width={200} />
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
              <span className="text-[#1a7aff]" style={d(`${0.1 + ABOUT.lines.length * 0.12}s`)}>
                {ABOUT.highlight}
              </span>
            </span>
          </h2>

          <p className={`${s.rv} mt-5 max-w-md text-base leading-relaxed text-slate-500`} style={d(".5s")}>
            {ABOUT.description}
          </p>

          <div className="mt-7 grid max-w-md grid-cols-3 gap-4">
            <div className={`${s.rv} border-t border-slate-200 pt-3`} style={d(".65s")}>
              <p className="text-3xl font-bold text-[#0b1530]"><Count to={9} run={inView} delay={650} /></p>
              <p className="text-sm text-slate-500">Services</p>
            </div>
            <div className={`${s.rv} border-t border-slate-200 pt-3`} style={d(".75s")}>
              <p className="text-3xl font-bold text-[#0b1530]"><Count to={7} run={inView} delay={750} /></p>
              <p className="text-sm text-slate-500">Products</p>
            </div>
            <div className={`${s.rv} border-t border-slate-200 pt-3`} style={d(".85s")}>
              <p className="text-3xl font-bold text-[#0b1530]">
                <Count to={1} run={inView} delay={850} /> <span className="text-base font-medium text-slate-500">day</span>
              </p>
              <p className="text-sm text-slate-500">Typical reply</p>
            </div>
          </div>

          <div className={`${s.rv} mt-8`} style={d("1s")}>
            <Link
              href={ABOUT.primary.href}
              className="inline-flex items-center gap-2 rounded-full bg-[#1a7aff] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-[#1668d9]"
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

export function TeamBlock() {
  const [ref, inView] = useInView<HTMLElement>(0.3);

  return (
    <section ref={ref} className={`${s.root} ${inView ? s.in : ""} px-6 pb-20 md:pb-28`}>
      <div
        className={`${s.rv} relative mx-auto grid max-w-6xl items-center gap-10 overflow-hidden rounded-[2rem] border border-blue-100 bg-[#eaf2ff] p-6 shadow-[0_24px_70px_rgba(24,67,128,0.08)] sm:p-8 md:grid-cols-[1.05fr_1fr] md:gap-8 md:p-14`}
        style={d("0s")}
      >
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-blue-200/60" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 left-[28%] h-80 w-80 rounded-full bg-[radial-gradient(closest-side,rgba(147,197,253,0.22),transparent)]" />
        {/* TEXT */}
        <div className="relative z-10">
          <p className={`${s.rv} mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#1a7aff]`} style={d(".2s")}>
            {TEAM.eyebrow}
          </p>

          <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[1.08] tracking-tight text-[#0b1530]">
            {TEAM.lines.map((line, i) => (
              <span key={line} className={s.ln} style={d(`${0.25 + i * 0.12}s`)}>
                <span style={d(`${0.25 + i * 0.12}s`)}>{line}</span>
              </span>
            ))}
            <span className={s.ln} style={d(`${0.25 + TEAM.lines.length * 0.12}s`)}>
              <span className="text-[#1a7aff]" style={d(`${0.25 + TEAM.lines.length * 0.12}s`)}>
                {TEAM.highlight}
              </span>
            </span>
          </h2>

          <p className={`${s.rv} mt-5 max-w-md text-base leading-relaxed text-slate-600`} style={d(".55s")}>
            {TEAM.description}
          </p>

          <div className={`${s.rv} mt-7`} style={d(".7s")}>
            <Link
              href={TEAM.cta.href}
              className="inline-flex items-center gap-2 rounded-full bg-[#1a7aff] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-[#1668d9]"
            >
              {TEAM.cta.label}
              <Arrow />
            </Link>
          </div>
        </div>

        {/* HUB DIAGRAM */}
        <div className="relative z-10 mx-auto aspect-[4/3] w-full max-w-[460px]">
          <div
            aria-hidden
            className="absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(147,197,253,0.35),transparent)]"
          />

          <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden>
            {TEAM.nodes.map((n, i) => (
              <path
                key={n.label}
                className={s.spoke}
                pathLength={1}
                d={`M200 150 L${n.x * 4} ${n.y * 3}`}
                fill="none"
                stroke="#60a5fa"
                strokeWidth="1.5"
                strokeLinecap="round"
                style={d(`${0.8 + i * 0.15}s`)}
              />
            ))}
          </svg>

          {/* hub */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div
              className={`${s.pop} relative flex h-28 w-28 items-center justify-center rounded-full bg-white shadow-xl shadow-blue-900/10 md:h-32 md:w-32`}
              style={d(".4s")}
            >
              <span className={s.hubRing} aria-hidden />
              <div className="flex h-[66%] w-[66%] items-center justify-center rounded-full bg-[#0b1530] text-sky-300">
                <svg aria-hidden viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="8" r="3.2" />
                  <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
                  <circle cx="17" cy="9" r="2.4" />
                  <path d="M16 14.2c2.9.3 5 2.8 5 5.8" />
                </svg>
              </div>
            </div>
          </div>

          {/* chips */}
          {TEAM.nodes.map((n, i) => (
            <div
              key={n.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
            >
              <div
                className={`${s.pop} whitespace-nowrap rounded-xl border border-blue-100 bg-white px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#1a7aff] shadow-md shadow-blue-900/5 transition-shadow hover:border-blue-300 hover:shadow-lg md:px-4 md:py-2.5 md:text-xs`}
                style={d(`${1.4 + i * 0.15}s`)}
              >
                {n.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function AboutSection() {
  return <AboutBlock />;
}
