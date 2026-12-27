"use client";
import { useEffect, useRef } from "react";

export type GlobeClient = {
  id: string | number;
  clientType?: string;
  city?: string;
  lat?: number;
  lng?: number;
  shortQuote: string;
};

type Props = {
  clients: GlobeClient[];
  activeIndex: number;
  userMode: boolean;
  /** "spin" = full revolutions, "swing" = sweeps back and forth over Asia */
  autoMotion?: "spin" | "swing";
  dotsUrl?: string;
  className?: string;
};

/* ---- tune the look here ---- */
const THEME = { sphereA: "#3f8ee8", sphereB: "#0c447c", sphereC: "#031a33", glow: "90,160,255", world: "200,228,255", pin: "#e5484d" };
const NEPAL = { lon: 84.1, lat: 28.3, spanRad: 0.125 }; // spanRad = Nepal's width on a unit sphere
const NEPAL_BOX = { w: 79.9, e: 88.3, s: 26.2, n: 30.6 };
const AUTO = { degPerSec: 12, lat: 16 };
const ZOOM_PANEL = 0.69;
const ZOOM_GLOBE = 0.8; // Cap larger panels so Nepal stays inside the sphere

const RAD = Math.PI / 180;
type Geo = { world: number[]; nepal: number[]; ring: number[] };

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

async function buildGeo(dotsUrl: string): Promise<Geo> {
  const response = await fetch(dotsUrl);
  if (!response.ok) throw new Error(`Globe dots request failed with ${response.status}`);
  return response.json() as Promise<Geo>;
}

export default function TestimonialGlobe(props: Props) {
  const { clients, activeIndex, className, dotsUrl = "/geo/globe-dots.json" } = props;
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const live = useRef(props);

  useEffect(() => {
    live.current = props;
  });

  useEffect(() => {
    const wrapEl = wrapRef.current!, canvas = canvasRef.current!, pop = popRef.current!;
    const ctx = canvas.getContext("2d")!;
    const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionPreference.matches;
    let geo: Geo | null = null, raf = 0, running = false, onScreen = false, w = 0, h = 0, dpr = 1, last = 0, t = 0;
    let previousUserMode = false, previousActiveIndex = -1, geoStarted = false;
    const v = { lon: 20, lat: AUTO.lat, R: 0 };

    const resize = () => {
      const r = wrapEl.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      if (!v.R) v.R = baseR();
    };
    const baseR = () => Math.min(w, h) * 0.42;
    const zoomR = () => (Math.min(ZOOM_PANEL * w, ZOOM_GLOBE * Math.min(w, h))) / NEPAL.spanRad;

    const frame = (now: number) => {
      raf = 0;
      if (!running) return;
      const dt = Math.min((now - (last || now)) / 1000, 0.05); last = now; t += dt;
      const { clients: cs, activeIndex: ai, userMode, autoMotion = "spin" } = live.current;
      const c = cs[ai];
      const base = baseR(), ease = 1 - Math.pow(0.05, dt); // ~5% per frame at 60fps
      let tLon = v.lon, tLat = AUTO.lat, tR = base, settledRef = false;

      if (reduced) { tLon = NEPAL.lon; tLat = NEPAL.lat; tR = base; v.lon = tLon; v.lat = tLat; }
      else if (!userMode) {
        if (autoMotion === "swing") { tLon = NEPAL.lon + 75 * Math.sin(t * 0.35); v.lon = lerp(v.lon, tLon, ease); }
        else v.lon = wrap(v.lon + AUTO.degPerSec * dt);
      } else if (userMode && c?.lat != null && c.lng != null) {
        const inNepal = c.lng > NEPAL_BOX.w && c.lng < NEPAL_BOX.e && c.lat > NEPAL_BOX.s && c.lat < NEPAL_BOX.n;
        const focusClient = previousUserMode && previousActiveIndex !== ai;
        tLon = inNepal && !focusClient ? NEPAL.lon : c.lng;
        tLat = inNepal && !focusClient ? NEPAL.lat : c.lat;
        tR = inNepal ? zoomR() : base * 4;
        v.lon = wrap(v.lon + wrap(tLon - v.lon) * ease);
      }
      v.lat = lerp(v.lat, tLat, ease); v.R = lerp(v.R, tR, ease);
      if (userMode && !reduced && c?.lat != null && c.lng != null) {
        settledRef = Math.abs(wrap(tLon - v.lon)) < 0.8 && Math.abs(tLat - v.lat) < 0.8 && Math.abs(v.R / tR - 1) < 0.04;
      }
      if (userMode && reduced && c?.lat != null && c.lng != null) settledRef = true;
      previousUserMode = userMode;
      previousActiveIndex = ai;

      const z = smooth((v.R - base) / Math.max(zoomR() - base, 1)); // 0 = globe, 1 = zoomed to Nepal
      const cx = w / 2, cy = h * 0.52, clipR = Math.min(v.R, Math.min(w, h) * 0.46);
      const sl = Math.sin(v.lat * RAD), cl = Math.cos(v.lat * RAD);
      const proj = (lng: number, lat: number): [number, number, number] => {
        const a = lat * RAD, d = (lng - v.lon) * RAD, ca = Math.cos(a);
        return [cx + v.R * ca * Math.sin(d), cy - v.R * (cl * Math.sin(a) - sl * ca * Math.cos(d)), sl * Math.sin(a) + cl * ca * Math.cos(d)];
      };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // sphere with soft glow
      const g = ctx.createRadialGradient(cx - clipR * 0.35, cy - clipR * 0.4, clipR * 0.05, cx, cy, clipR * 1.15);
      g.addColorStop(0, THEME.sphereA); g.addColorStop(0.6, THEME.sphereB); g.addColorStop(1, THEME.sphereC);
      ctx.save();
      ctx.shadowColor = `rgba(${THEME.glow},${0.55 * (1 - z)})`; ctx.shadowBlur = 28;
      ctx.beginPath(); ctx.arc(cx, cy, clipR, 0, 7); ctx.fillStyle = g; ctx.fill();
      ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, clipR, 0, 7); ctx.clip();

      if (geo) {
        const worldA = 1 - clamp(z * 1.5, 0, 1);
        if (worldA > 0.01) for (let i = 0; i < geo.world.length; i += 2) {
          const lo = geo.world[i], la = geo.world[i + 1];
          const [x, y, d] = proj(lo, la);
          if (d <= 0) continue;
          ctx.fillStyle = `rgba(${THEME.world},${(0.18 + d * 0.7) * worldA})`;
          ctx.beginPath(); ctx.arc(x, y, 1.2 + d * 1.6, 0, 7); ctx.fill();
        }
        // Draw the visible portions of the official Nepal outline.
        ctx.beginPath();
        let started = false;
        for (let i = 0; i < geo.ring.length; i += 2) {
          const lo = geo.ring[i], la = geo.ring[i + 1];
          const [x, y, d] = proj(lo, la);
          if (d <= 0) { started = false; continue; }
          if (started) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
          started = true;
        }
        ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1 + z * 1.5; ctx.stroke();
        // Nepal dots (only when zoomed enough to be spaced out)
        const spacing = v.R * 0.09 * RAD;
        if (spacing > 2.5) for (let i = 0; i < geo.nepal.length; i += 2) {
          const lo = geo.nepal[i], la = geo.nepal[i + 1];
          const [x, y, d] = proj(lo, la);
          if (d <= 0 || x < -10 || x > w + 10 || y < -10 || y > h + 10) continue;
          ctx.fillStyle = "rgba(190,225,255,.85)";
          ctx.beginPath(); ctx.arc(x, y, clamp(spacing * 0.22, 1, 2.6), 0, 7); ctx.fill();
        }
      }
      ctx.restore();

      // active pin + popup (popup follows the pin every frame)
      let show = false;
      if (c?.lat != null && c.lng != null) {
        const [x, y, d] = proj(c.lng, c.lat);
        show = userMode && settledRef && d > 0.25 && Math.hypot(x - cx, y - cy) < clipR * 0.97;
        if (show) {
          const s = 1 + z * 0.3;
          ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.bezierCurveTo(-6, -11, -16, -21, -16, -32); ctx.arc(0, -32, 16, Math.PI, 0); ctx.bezierCurveTo(16, -21, 6, -11, 0, 0);
          ctx.fillStyle = THEME.pin; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -32, 6, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.restore();
          const pw = pop.offsetWidth, ph = pop.offsetHeight, pinH = 54 * s;
          const left = clamp(x - pw / 2, 8, Math.max(8, w - pw - 8));
          const topAbove = y - pinH - ph - 10;
          const topBelow = y + 14;
          const belowFits = topBelow + ph <= h - 8;
          const above = topAbove >= 8 || !belowFits;
          const top = above ? clamp(topAbove, 8, Math.max(8, h - ph - 8)) : topBelow;
          pop.style.transform = `translate(${left}px, ${top}px)`;
          pop.style.setProperty("--tail", `${clamp(x - left, 14, pw - 14)}px`);
          pop.dataset.flip = above ? "up" : "down";
        }
      }
      pop.style.opacity = show ? "1" : "0";
      pop.style.visibility = show ? "visible" : "hidden";
      pop.setAttribute("aria-hidden", show ? "false" : "true");
      if (!reduced) raf = requestAnimationFrame(frame);
    };

    const renderOnce = () => { if (!running && onScreen && !document.hidden) { running = true; frame(performance.now()); running = false; } };
    const start = () => { if (!running && onScreen && !document.hidden && !reduced) { running = true; last = 0; raf = requestAnimationFrame(frame); } };
    const stop = () => { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) {
        if (reduced) renderOnce();
        else start();
      } else {
        stop();
      }
    }, { threshold: 0 });
    const loadIo = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || geoStarted) return;
      geoStarted = true;
      void buildGeo(dotsUrl).then((gx) => {
        geo = gx;
        if (reduced) renderOnce();
        else start();
      }).catch((error) => console.error("Unable to load the Nepal globe boundary", error));
      loadIo.disconnect();
    }, { rootMargin: "200px 0px", threshold: 0 });
    const ro = new ResizeObserver(resize);
    const vis = () => (document.hidden ? stop() : (reduced ? renderOnce() : start()));
    const updateMotionPreference = () => {
      reduced = motionPreference.matches;
      if (reduced) { stop(); renderOnce(); }
      else start();
    };
    resize(); io.observe(wrapEl); loadIo.observe(wrapEl); ro.observe(wrapEl);
    document.addEventListener("visibilitychange", vis);
    motionPreference.addEventListener("change", updateMotionPreference);
    return () => {
      stop(); io.disconnect(); loadIo.disconnect(); ro.disconnect();
      document.removeEventListener("visibilitychange", vis);
      motionPreference.removeEventListener("change", updateMotionPreference);
    };
  }, [dotsUrl]);

  const c = clients[activeIndex];
  return (
    <div ref={wrapRef} className={className} style={{ position: "relative", width: "100%", height: "100%" }}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div ref={popRef} className="globe-pop" role="status" aria-live="polite"
        aria-hidden="true"
        style={{ position: "absolute", left: 0, top: 0, width: 230, opacity: 0, visibility: "hidden", transition: "opacity .3s", pointerEvents: "none" }}>
        <b>{c?.clientType || "Client"}{c?.city ? ` · ${c.city}` : ""}</b>
        <span>“{c?.shortQuote}”</span>
      </div>
    </div>
  );
}
