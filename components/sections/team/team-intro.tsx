import Image from "next/image";
import Link from "next/link";
import { teamIntro } from "@/data/team-intro";
import Reveal from "@/components/ui/reveal";
import TeamOrbit from "@/components/ui/team-orbit";
import styles from "./team-intro.module.css";

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function TeamIntro() {
  return (
    <section aria-labelledby="team-intro-heading" className="w-full pt-4 pb-24">
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="grid items-start gap-10 rounded-[2rem] border border-blue-100 bg-[#eaf2ff] p-5 shadow-[0_24px_70px_rgba(24,67,128,0.08)] sm:p-8 lg:grid-cols-2 lg:gap-12 lg:p-10 xl:gap-16">
          <div className="min-w-0">
            <Reveal delay={0}>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#1a7aff]">
                {teamIntro.eyebrow}
              </p>
            </Reveal>

            <Reveal delay={60}>
              <h2
                className="text-3xl font-extrabold leading-[1.08] tracking-tight text-[#0b1530] md:text-4xl"
                id="team-intro-heading"
              >
                <span className="block">{teamIntro.heading}</span>
                <span className="block text-[#1a7aff]">
                  {teamIntro.highlightedHeading}
                </span>
              </h2>
            </Reveal>

            <Reveal delay={120}>
              <p className="mt-4 max-w-md text-base leading-7 text-slate-600">
                {teamIntro.description}
              </p>
            </Reveal>

            <Reveal className="mt-6" delay={180}>
            <div className="-ml-5 md:-ml-6">
                <TeamOrbit
                  members={teamIntro.teamMembers}
                  moreCount={teamIntro.moreTeamMembers}
                />
              </div>
            </Reveal>

            <Reveal className="mt-6 flex justify-start" delay={240}>
              <Link
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#1a7aff] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-colors hover:bg-[#1668d9] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1a7aff]"
                href={teamIntro.cta.href}
              >
                {teamIntro.cta.label}
                <Arrow />
              </Link>
            </Reveal>
          </div>

          <Reveal className="relative w-full lg:mt-0" delay={100} direction="right" duration={600}>
            <div aria-hidden="true" className={styles.floatingBlob} />
            <figure className={`${styles.ceoCard} relative z-10 mx-auto w-full max-w-[480px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-900/10 lg:ml-auto lg:mr-0`}>
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-blue-100">
                <Image
                  alt={teamIntro.ceo.imageAlt}
                  className="object-cover object-top"
                  fill
                  sizes="(min-width: 768px) 480px, 100vw"
                  src={teamIntro.ceo.image}
                />
              </div>
              <figcaption className="p-5 sm:p-6">
                <Reveal className="mb-1" delay={450} duration={300}>
                  <span aria-hidden="true" className="block text-4xl font-semibold leading-none text-blue-300">
                    {"\u201C"}
                  </span>
                </Reveal>
                <blockquote className="m-0 text-base leading-7 text-slate-600">
                  <p className="m-0">{teamIntro.ceo.quote}</p>
                </blockquote>
                <div className="my-5 border-t border-slate-200" />
                <div className="grid min-w-0 grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 gap-y-1">
                  <Image
                    alt={`${teamIntro.ceo.name} avatar`}
                    className="row-span-2 h-10 w-10 shrink-0 rounded-full object-cover object-top ring-2 ring-white shadow-sm"
                    height={40}
                    sizes="40px"
                    src={teamIntro.ceo.image}
                    width={40}
                  />
                  <span className="text-sm font-semibold text-slate-900">
                    {teamIntro.ceo.name}
                  </span>
                  <span className="col-span-2 col-start-1 whitespace-nowrap text-[10px] text-slate-500 sm:col-span-1 sm:col-start-2 sm:text-xs">
                    {teamIntro.ceo.title}
                  </span>
                </div>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
