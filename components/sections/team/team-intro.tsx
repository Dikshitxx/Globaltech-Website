import Image from "next/image";
import Link from "next/link";
import { teamIntro } from "@/data/team-intro";
import { getPublishedTeamMembers } from "@/lib/team-members";
import { getTeamMemberInitials, hasTeamMemberPhoto } from "@/lib/team-member-presentation";
import Reveal from "./reveal";
import TeamOrbit from "./team-orbit";
import styles from "./team-intro.module.css";

type TeamMember = Awaited<ReturnType<typeof getPublishedTeamMembers>>[number];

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

function TeamCeoCard({ ceo, compact = false }: { ceo: TeamMember; compact?: boolean }) {
  const hasPhoto = hasTeamMemberPhoto(ceo.image);

  return (
    <figure
      className={
        compact
          ? "m-0 w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          : `${styles.ceoCard} relative z-10 mx-auto w-full max-w-[480px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-900/10 lg:ml-auto lg:mr-0`
      }
    >
      {!compact && (
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-white">
          {hasPhoto ? (
            <Image
              alt={ceo.name}
              className="object-cover object-top"
              fill
              sizes="(min-width: 768px) 480px, 100vw"
              src={ceo.image!}
            />
          ) : (
            <div aria-hidden="true" className="grid h-full place-items-center bg-[radial-gradient(ellipse_at_center,#D8EBFF_0%,#EDF5FF_70%)] text-7xl font-bold tracking-[-0.06em] text-[#1685E8]/55">
              {getTeamMemberInitials(ceo.name)}
            </div>
          )}
        </div>
      )}
      <figcaption className={compact ? "" : "p-5 sm:p-6"}>
        {!compact && (
          <Reveal className="mb-1" delay={450} duration={300}>
            <span aria-hidden="true" className="block text-4xl font-semibold leading-none text-blue-300">
              {"\u201C"}
            </span>
          </Reveal>
        )}
        <blockquote className={compact ? "m-0 text-[15px] leading-6 text-slate-600" : "m-0 text-base leading-7 text-slate-600"}>
          <p className="m-0">{teamIntro.ceoQuote}</p>
        </blockquote>
        {!compact && <div className="my-5 border-t border-slate-200" />}
        <div className={compact ? "mt-4 flex min-w-0 items-center gap-3" : "grid min-w-0 grid-cols-[40px_minmax(0,1fr)] items-center gap-x-3 gap-y-1"}>
          {hasPhoto ? (
            <Image
              alt={`Portrait of ${ceo.name}`}
              className={
                compact
                  ? "h-[72px] w-16 shrink-0 rounded-xl bg-white object-cover object-top"
                  : "row-span-2 h-10 w-10 shrink-0 rounded-full bg-white object-cover object-top ring-2 ring-white shadow-sm"
              }
              height={compact ? 72 : 40}
              sizes={compact ? "64px" : "40px"}
              src={ceo.image!}
              width={compact ? 64 : 40}
            />
          ) : (
            <span
              aria-hidden="true"
              className={
                compact
                  ? "grid h-[72px] w-16 shrink-0 place-items-center rounded-xl bg-[#EAF3FF] text-xl font-semibold text-[#087BEE]"
                  : "row-span-2 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EAF3FF] text-sm font-semibold text-[#087BEE] ring-2 ring-white shadow-sm"
              }
            >
              {getTeamMemberInitials(ceo.name)}
            </span>
          )}
          <span className={compact ? "flex min-w-0 flex-col gap-1" : "text-sm font-semibold text-slate-900"}>{ceo.name}</span>
          <span className={compact ? "text-xs leading-5 text-slate-500" : "col-span-2 col-start-1 whitespace-nowrap text-[10px] text-slate-500 sm:col-span-1 sm:col-start-2 sm:text-xs"}>{ceo.position}</span>
        </div>
      </figcaption>
    </figure>
  );
}

export default async function TeamIntro() {
  const members = await getPublishedTeamMembers();
  const ceo = members.find((member) => member.isCeo) ?? null;
  const colleagues = members.filter((member) => !member.isCeo);
  const visibleTeamMembers = colleagues.slice(0, 4);
  const orbitMembers = colleagues.slice(0, 8).map(({ id, name, image }) => ({ id, name, image }));
  const additionalTeamMemberCount = Math.max(0, colleagues.length - visibleTeamMembers.length);
  const mobileLabel = `Published team profiles: ${visibleTeamMembers.map((member) => member.name).join(", ")}${additionalTeamMemberCount ? ` and ${additionalTeamMemberCount} more` : ""}`;

  return (
    <section aria-labelledby="team-intro-heading" className="w-full pt-4 pb-3">
      <div className="mx-auto max-w-[1240px] px-5 lg:px-6">
        <div className="grid items-start gap-10 rounded-[2rem] border border-blue-100 bg-[#eaf2ff] p-5 shadow-[0_24px_70px_rgba(24,67,128,0.08)] lg:-ml-32 lg:w-[calc(100%_+_8rem)] lg:grid-cols-2 lg:gap-12 lg:py-10 lg:pr-10 lg:pl-[168px] xl:gap-16">
          <div className="min-w-0">
            <Reveal className="hidden lg:block" delay={0}>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#1a7aff]">{teamIntro.eyebrow}</p>
            </Reveal>

            <Reveal delay={60}>
              <h2 className="text-3xl font-extrabold leading-[1.08] tracking-tight text-[#0b1530] md:text-4xl" id="team-intro-heading">
                <span className="block">{teamIntro.heading}</span>
                <span className="block text-[#1a7aff]">{teamIntro.highlightedHeading}</span>
              </h2>
            </Reveal>

            <Reveal delay={120}>
              <p className="mt-4 max-w-md text-base leading-7 text-slate-600">{teamIntro.description}</p>
            </Reveal>

            <Reveal className="mt-6 hidden lg:block" delay={180}>
              <div className="-ml-5 md:-ml-6">
                <TeamOrbit members={orbitMembers} moreCount={Math.max(0, colleagues.length - orbitMembers.length)} />
              </div>
            </Reveal>

            <Reveal className="mt-6 lg:hidden" delay={180}>
              {visibleTeamMembers.length ? (
                <div aria-label={mobileLabel} className="flex items-center" role="img">
                  {visibleTeamMembers.map((member, index) => (
                    <span className={`relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-blue-100 text-sm font-semibold text-[#087BEE] shadow-sm ${index > 0 ? "-ml-2.5" : ""}`} key={member.id} style={{ zIndex: index + 1 }}>
                      {hasTeamMemberPhoto(member.image) ? <Image alt="" className="object-cover" fill sizes="44px" src={member.image} /> : getTeamMemberInitials(member.name)}
                    </span>
                  ))}
                  {additionalTeamMemberCount > 0 && (
                    <span aria-hidden="true" className="relative z-10 -ml-2.5 grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-white bg-[#1a7aff] text-xs font-bold text-white shadow-sm">+{additionalTeamMemberCount}</span>
                  )}
                </div>
              ) : <p className="m-0 text-sm leading-6 text-slate-600">Team profiles will appear here when they are published.</p>}
            </Reveal>

            <Reveal className="mt-4 flex justify-start lg:mt-6" delay={240}>
              <Link className="group inline-flex min-h-11 items-center gap-2 text-base font-semibold text-[#1a7aff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1a7aff] lg:min-h-12 lg:justify-center lg:rounded-full lg:bg-[#1a7aff] lg:px-6 lg:py-3 lg:text-sm lg:text-white lg:shadow-md lg:shadow-blue-600/20 lg:transition-colors lg:hover:-translate-y-0.5 lg:hover:bg-[#1668d9]" href={teamIntro.cta.href}>
                {teamIntro.cta.label}
                <Arrow />
              </Link>
            </Reveal>

            {ceo && <Reveal className="mt-5 w-full lg:hidden" delay={300}><TeamCeoCard ceo={ceo} compact /></Reveal>}
          </div>

          {ceo && (
            <Reveal className="relative hidden w-full lg:mt-0 lg:block" delay={100} direction="right" duration={600}>
              <div aria-hidden="true" className={`${styles.floatingBlob} hidden lg:block`} />
              <TeamCeoCard ceo={ceo} />
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
