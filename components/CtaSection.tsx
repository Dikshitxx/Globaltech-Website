import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./CtaSection.module.css";
import { ctaActions } from "@/data/footer";

type CtaAction = {
  label: string;
  href: string;
};

type CtaSectionProps = {
  eyebrow?: string;
  heading?: ReactNode;
  description?: ReactNode;
  primaryAction?: CtaAction;
  secondaryAction?: CtaAction | null;
  sectionId?: string;
  headingId?: string;
};

function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 20 20"
    >
      <path d="M3.5 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

export default function CtaSection({
  eyebrow = "Let's build together",
  heading,
  description = "Let's talk about how we can help your business grow.",
  primaryAction = ctaActions.contact,
  secondaryAction = ctaActions.services,
  sectionId = "contact",
  headingId = "home-cta-heading",
}: CtaSectionProps) {
  return (
    <section
      aria-labelledby={headingId}
      className="relative isolate flex min-h-[440px] items-center justify-center overflow-hidden bg-[#050C22] px-5 pb-1 pt-12 text-center sm:min-h-[441px] sm:px-8"
      id={sectionId}
    >
      <Image
        alt=""
        aria-hidden="true"
        className="object-cover object-center"
        fill
        priority
        sizes="100vw"
        src="/footer/mountains.svg"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,12,34,0.02)_0%,rgba(5,12,34,0.04)_56%,#050c22_100%)]"
      />

      <div className={`${styles.content} relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center`}>
        <p className="mb-7 inline-flex min-h-10 items-center rounded-full border border-[#1685E8]/75 bg-white/25 px-5 text-[13px] font-semibold uppercase tracking-[0.075em] text-[#0564C7] shadow-[0_1px_12px_rgba(255,255,255,0.14)] backdrop-blur-sm sm:mb-7 sm:text-sm">
          {eyebrow}
        </p>

        <h2
          className="m-0 text-[clamp(2.5rem,3.25vw,3.45rem)] font-bold leading-[1.08] tracking-[-0.055em] text-white [text-shadow:0_2px_24px_rgba(3,18,54,0.35)]"
          id={headingId}
        >
          {heading ?? (
            <>
              Ready to get <span className="text-[#7FB0FF]">started?</span>
            </>
          )}
        </h2>

        <p className="mb-0 mt-4 text-base leading-7 text-[#E5ECFF] [text-shadow:0_1px_12px_rgba(3,18,54,0.55)] sm:mt-5 sm:text-[21px] sm:leading-8">
          {description}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:mt-7">
          <a
            className="group inline-flex min-h-[52px] items-center justify-center gap-3 rounded-full bg-white px-7 text-base font-semibold text-[#0F172A] no-underline shadow-[0_8px_22px_rgba(0,15,50,0.2)] transition-[background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#F2F8FE] hover:shadow-[0_12px_28px_rgba(0,15,50,0.25)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
            href={primaryAction.href}
          >
            {primaryAction.label}
            <ArrowIcon className="h-[18px] w-[18px] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </a>
          {secondaryAction && (
            <Link
              className="group inline-flex min-h-[48px] items-center gap-3 text-[15px] font-semibold text-white underline decoration-white/75 decoration-1 underline-offset-[9px] transition-colors duration-200 hover:text-[#C7DDF8] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none sm:text-base"
              href={secondaryAction.href}
            >
              {secondaryAction.label}
              <ArrowIcon className="h-[18px] w-[18px] no-underline transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
