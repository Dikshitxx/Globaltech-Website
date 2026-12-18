import { useId } from "react";

type Props = {
  dots?: boolean;
  className?: string;
};

export default function BlobBackdrop({ dots = true, className = "" }: Props) {
  const uid = useId().replace(/:/g, "");
  const g = (n: string) => `${uid}-${n}`;

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#f8fbff] ${className}`}
    >
      {/* TOP-RIGHT: very light, desaturated grey-blue */}
      <svg
        viewBox="0 0 700 460"
        className="absolute right-0 top-0 block h-auto w-[34%] min-w-[240px] max-w-[500px]"
        preserveAspectRatio="xMaxYMin meet"
      >
        <defs>
          <linearGradient id={g("tr")} x1="1" y1="0" x2="0.2" y2="1">
            <stop offset="0" stopColor="#dbe4f3" stopOpacity="0.5" />
            <stop offset="0.6" stopColor="#e8eef8" stopOpacity="0.25" />
            <stop offset="1" stopColor="#f1f5fb" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M700 0 V390 C640 455 520 470 430 400 C340 330 360 190 250 120 C190 82 110 44 60 0 Z"
          fill={`url(#${g("tr")})`}
        />
      </svg>

      {/* BOTTOM-LEFT: a little heavier */}
      <svg
        viewBox="0 0 600 400"
        className="absolute bottom-0 left-0 block h-auto w-[38%] min-w-[240px] max-w-[560px]"
        preserveAspectRatio="xMinYMax meet"
      >
        <defs>
          <linearGradient id={g("bl")} x1="0" y1="1" x2="0.9" y2="0.1">
            <stop offset="0" stopColor="#93c5fd" stopOpacity="0.5" />
            <stop offset="0.6" stopColor="#bfdbfe" stopOpacity="0.26" />
            <stop offset="1" stopColor="#dbeafe" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 400 V110 C60 60 170 82 240 155 C310 228 400 248 470 330 C490 354 505 378 520 400 Z"
          fill={`url(#${g("bl")})`}
        />
      </svg>

      {/* BOTTOM-RIGHT: very light, desaturated */}
      <svg
        viewBox="0 0 600 400"
        className="absolute bottom-0 right-0 block h-auto w-[26%] min-w-[180px] max-w-[400px]"
        preserveAspectRatio="xMaxYMax meet"
      >
        <defs>
          <linearGradient id={g("br")} x1="1" y1="1" x2="0.1" y2="0.1">
            <stop offset="0" stopColor="#dbe4f3" stopOpacity="0.42" />
            <stop offset="0.6" stopColor="#e8eef8" stopOpacity="0.2" />
            <stop offset="1" stopColor="#f1f5fb" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M600 400 V60 C540 38 450 78 400 150 C350 222 290 250 220 312 C190 338 170 370 160 400 Z"
          fill={`url(#${g("br")})`}
        />
      </svg>

      {/* glow behind the left laptop: a bit stronger */}
      <div className="absolute left-[5%] top-[16%] h-72 w-[32rem] max-w-[80%] bg-[radial-gradient(closest-side,rgba(147,197,253,0.30),transparent)]" />

      {/* tiny accent circles */}
      <span className="absolute left-[7%] top-[33%] h-5 w-5 rounded-full bg-blue-200/70" />
      <span className="absolute right-[26%] top-[12%] h-4 w-4 rounded-full bg-slate-200/80" />

      {/* one dot grid only, top-left, desktop only */}
      {dots && (
        <div className="absolute left-10 top-10 hidden h-24 w-24 opacity-60 md:block [background-image:radial-gradient(#93c5fd_1.5px,transparent_1.5px)] [background-size:20px_20px]" />
      )}
    </div>
  );
}
