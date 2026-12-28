import Image from "next/image";
import Link from "next/link";
import { teamIntro } from "@/data/team-intro";
import Reveal from "./reveal";
import TeamOrbit from "./team-orbit";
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
  const visibleTeamMembers = teamIntro.teamMembers.slice(0, 4);
  const additionalTeamMemberCount =
    Math.max(
      0,
      teamIntro.teamMembers.length - visibleTeamMembers.length + teamIntro.moreTeamMembers,
    );

  return (
    <section aria-labelledby="team-intro-heading" className="w-full pt-4 pb-3">
      <div className="mx-auto max-w-[1240px] px-5 lg:px-6">
        <div className="grid items-start gap-10 rounded-[2rem] border border-blue-100 bg-[#eaf2ff] p-5 shadow-[0_24px_70px_rgba(24,67,128,0.08)] lg:-ml-32 lg:w-[calc(100%_+_8rem)] lg:grid-cols-2 lg:gap-12 lg:py-10 lg:pr-10 lg:pl-[168px] xl:gap-16">
          <div className="min-w-0">
            <Reveal className="hidden lg:block" delay={0}>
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

            <Reveal className="mt-6 hidden lg:block" delay={180}>
              <div className="-ml-5 md:-ml-6">
                <TeamOrbit
                  members={teamIntro.teamMembers}
                  moreCount={teamIntro.moreTeamMembers}
                />
              </div>
            </Reveal>

            <Reveal className="mt-6 lg:hidden" delay={180}>
              <div
                aria-label={`Portraits unavailable for ${visibleTeamMembers.map((member) => member.name).join(", ")} and ${additionalTeamMemberCount} more members`}
                className="flex items-center"
                role="img"
              >
                {visibleTeamMembers.map((member, index) => (
                  <span
                    className={`relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-white bg-blue-100 shadow-sm ${index > 0 ? "-ml-2.5" : ""}`}
                    key={member.name}
                    style={{ zIndex: index + 1 }}
                  >
                    <Image
                      alt=""
                      className="object-contain"
                      fill
                      sizes="44px"
                      src={member.image}
                    />
                  </span>
                ))}
                {additionalTeamMemberCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="relative z-10 -ml-2.5 grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-white bg-[#1a7aff] text-xs font-bold text-white shadow-sm"
                  >
                    +{additionalTeamMemberCount}
                  </span>
                )}
              </div>
            </Reveal>

            <Reveal className="mt-4 flex justify-start lg:mt-6" delay={240}>
              <Link
                className="group inline-flex min-h-11 items-center gap-2 text-base font-semibold text-[#1a7aff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1a7aff] lg:min-h-12 lg:justify-center lg:rounded-full lg:bg-[#1a7aff] lg:px-6 lg:py-3 lg:text-sm lg:text-white lg:shadow-md lg:shadow-blue-600/20 lg:transition-colors lg:hover:-translate-y-0.5 lg:hover:bg-[#1668d9]"
                href={teamIntro.cta.href}
              >
                {teamIntro.cta.label}
                <Arrow />
              </Link>
            </Reveal>

            <Reveal className="mt-5 w-full lg:hidden" delay={300}>
              <figure className="m-0 w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <blockquote className="m-0 text-[15px] leading-6 text-slate-600">
                  <p className="m-0">{teamIntro.ceo.quote}</p>
                </blockquote>
                <figcaption className="mt-4 flex min-w-0 items-center gap-3">
                  <Image
                    alt={teamIntro.ceo.imageAlt}
                    className="h-[72px] w-16 shrink-0 rounded-xl bg-white object-cover object-top"
                    height={72}
                    sizes="64px"
                    src={teamIntro.ceo.image}
                    width={64}
                  />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-sm font-semibold text-slate-900">
                      {teamIntro.ceo.name}
                    </span>
                    <span className="text-xs leading-5 text-slate-500">
                      {teamIntro.ceo.title}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          </div>

          <Reveal className="relative hidden w-full lg:mt-0 lg:block" delay={100} direction="right" duration={600}>
            <div aria-hidden="true" className={`${styles.floatingBlob} hidden lg:block`} />
            <figure className={`${styles.ceoCard} relative z-10 mx-auto w-full max-w-[480px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-900/10 lg:ml-auto lg:mr-0`}>
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-white">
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
                    alt={teamIntro.ceo.imageAlt}
                    className="row-span-2 h-10 w-10 shrink-0 rounded-full bg-white object-cover object-top ring-2 ring-white shadow-sm"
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
