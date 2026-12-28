import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import Footer from "@/components/layout/footer";
import { getPublishedTeamMembers } from "@/lib/team-members";
import { getTeamMemberInitials, hasTeamMemberPhoto } from "@/lib/team-member-presentation";

export const metadata: Metadata = {
  title: "Meet Our Team | GlobalTech Nepal",
  description:
    "Meet the people behind GlobalTech Nepal and learn about the business, ERP, software, accounting, systems and networking experience behind its work.",
};

const experienceAreas = [
  {
    number: "01",
    title: "Business development & ERP",
    description:
      "Business needs, customer goals and enterprise resource planning solutions come together at the start of the work.",
    icon: "business",
  },
  {
    number: "02",
    title: "Software & accounting",
    description:
      "The company develops Organization Management Software and customized ERP, alongside professional accounting training.",
    icon: "software",
  },
  {
    number: "03",
    title: "Systems, networking & cloud",
    description:
      "Systems and networking experience supports GlobalTech's cloud computing services and connected technology solutions.",
    icon: "network",
  },
];

function ExperienceIcon({ name }: { name: (typeof experienceAreas)[number]["icon"] }) {
  if (name === "business") {
    return (
      <svg aria-hidden="true" className="h-6 w-6 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]" viewBox="0 0 24 24">
        <path d="M4 19V6.5a1.5 1.5 0 0 1 1.5-1.5h13A1.5 1.5 0 0 1 20 6.5V19M3 19h18M8 9h3m-3 3h3m3-3h2m-2 3h2M10 19v-3h4v3" />
      </svg>
    );
  }

  if (name === "software") {
    return (
      <svg aria-hidden="true" className="h-6 w-6 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]" viewBox="0 0 24 24">
        <rect height="15" rx="2" width="18" x="3" y="4.5" />
        <path d="m8 10-2 2 2 2m8-4 2 2-2 2m-3-5-2 6" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" className="h-6 w-6 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="2.5" />
      <circle cx="5" cy="6" r="1.5" />
      <circle cx="19" cy="6" r="1.5" />
      <circle cx="5" cy="18" r="1.5" />
      <circle cx="19" cy="18" r="1.5" />
      <path d="m7 7 3.2 3.2m6.8-3.2-3.2 3.2M7 17l3.2-3.2m6.8 3.2-3.2-3.2" />
    </svg>
  );
}

type TeamMember = Awaited<ReturnType<typeof getPublishedTeamMembers>>[number];

function MemberCards({ members }: { members: TeamMember[] }) {
  if (!members.length) {
    return <p className="m-0 rounded-2xl border border-dashed border-[#CFE3FA] bg-white/70 px-5 py-6 text-sm leading-6 text-[#64748B]">Profiles will appear here when they are published.</p>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {members.map((member) => (
        <article className="overflow-hidden rounded-[22px] border border-[#DCE9F7] bg-white shadow-[0_12px_34px_rgba(15,39,70,0.06)]" key={member.id}>
          <div className="relative aspect-[4/3] overflow-hidden bg-[#EAF3FF]">
            {hasTeamMemberPhoto(member.image) ? (
              <Image alt={member.name} className="object-cover" fill sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 100vw" src={member.image} />
            ) : (
              <div aria-hidden="true" className="grid h-full place-items-center text-5xl font-bold tracking-[-0.06em] text-[#1685E8]/55">{getTeamMemberInitials(member.name)}</div>
            )}
          </div>
          <div className="p-5 sm:p-6">
            <h4 className="m-0 text-xl font-semibold tracking-[-0.035em] text-[#111827]">{member.name}</h4>
            <p className="mb-0 mt-1 text-sm font-semibold text-[#087BEE]">{member.position}</p>
            {member.bio && <p className="mb-0 mt-4 whitespace-pre-line text-sm leading-6 text-[#52647D]">{member.bio}</p>}
            {(member.email || member.linkedInUrl || member.whatsapp) && (
              <div aria-label={`${member.name} contact links`} className="mt-5 flex gap-2 border-t border-[#E6EEF7] pt-4" role="group">
                {member.email && (
                  <a
                    aria-label={`Email ${member.name}`}
                    className="grid h-10 w-10 place-items-center rounded-full border border-[#DCE9F7] text-[#087BEE] transition-colors hover:border-[#087BEE] hover:bg-[#EAF3FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]"
                    href={`mailto:${member.email}`}
                    title={`Email ${member.name}`}
                  >
                    <Mail aria-hidden="true" size={18} strokeWidth={1.8} />
                  </a>
                )}
                {member.linkedInUrl && (
                  <a
                    aria-label={`View ${member.name} on LinkedIn`}
                    className="grid h-10 w-10 place-items-center rounded-full border border-[#DCE9F7] text-[#087BEE] transition-colors hover:border-[#087BEE] hover:bg-[#EAF3FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]"
                    href={member.linkedInUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                    title={`View ${member.name} on LinkedIn`}
                  >
                    <svg aria-hidden="true" className="h-[18px] w-[18px] fill-current" viewBox="0 0 24 24">
                      <path d="M5.2 8.4H2.1V21h3.1V8.4ZM3.65 6.7c1 0 1.8-.8 1.8-1.8S4.65 3.1 3.65 3.1 1.85 3.9 1.85 4.9s.8 1.8 1.8 1.8ZM22.15 13.8c0-3.8-2-5.6-4.7-5.6-2.2 0-3.2 1.2-3.7 2V8.4h-3.1V21h3.1v-6.2c0-1.6.3-3.2 2.3-3.2s2 1.9 2 3.3V21h3.1v-7.2Z" />
                    </svg>
                  </a>
                )}
                {member.whatsapp && (
                  <a
                    aria-label={`Message ${member.name} on WhatsApp`}
                    className="grid h-10 w-10 place-items-center rounded-full border border-[#DCE9F7] text-[#087BEE] transition-colors hover:border-[#087BEE] hover:bg-[#EAF3FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]"
                    href={`https://wa.me/${member.whatsapp}`}
                    rel="noopener noreferrer"
                    target="_blank"
                    title={`Message ${member.name} on WhatsApp`}
                  >
                    <MessageCircle aria-hidden="true" size={18} strokeWidth={1.8} />
                  </a>
                )}
              </div>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

export default async function TeamPage() {
  const members = await getPublishedTeamMembers();
  const byDepartment = new Map<string, TeamMember[]>();
  for (const member of members) {
    const departmentMembers = byDepartment.get(member.department) ?? [];
    departmentMembers.push(member);
    byDepartment.set(member.department, departmentMembers);
  }
  const departmentGroups = [...byDepartment.entries()].sort(([firstDepartment, firstMembers], [secondDepartment, secondMembers]) => {
    const firstIsLeadership = firstDepartment === "Leadership & Management";
    const secondIsLeadership = secondDepartment === "Leadership & Management";
    if (firstIsLeadership !== secondIsLeadership) return firstIsLeadership ? -1 : 1;
    return firstMembers[0].departmentOrder - secondMembers[0].departmentOrder ||
      firstDepartment.localeCompare(secondDepartment);
  });

  return (
    <>
      <main className="min-w-0 flex-1">
        <section aria-labelledby="team-heading" className="relative isolate overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-28 h-[32rem] w-[32rem] rounded-full border border-[#1685E8]/10 sm:right-[7%]" />
          <div className="relative mx-auto grid max-w-[1240px] gap-8 px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:grid-cols-[1fr_0.92fr] lg:items-center lg:gap-14 lg:px-10 lg:pb-24 lg:pt-16">
            <div className="relative z-10 max-w-[680px]">
              <p className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#087BEE]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#22B8CF]" />
                People · GlobalTech Nepal
              </p>
              <h1 className="m-0 text-[clamp(2.8rem,6vw,5.65rem)] font-bold leading-[0.94] tracking-[-0.065em] text-[#111827]" id="team-heading">
                Meet the People Behind Globaltech
              </h1>
              <p className="mb-0 mt-6 max-w-[600px] text-base leading-7 text-[#52647D] sm:text-lg sm:leading-8">
                GlobalTech describes experience across business development, ERP, software development, accounting, systems and networking. Together, these areas support the practical software and cloud services the company provides.
              </p>
            </div>

            <div className="relative mx-auto min-h-[280px] w-full max-w-[560px] sm:min-h-[365px] lg:justify-self-end">
              <div aria-hidden="true" className="absolute inset-x-4 inset-y-3 rounded-[38%_26px_34%_26px] bg-[radial-gradient(ellipse_at_center,#D8EBFF_0%,#EDF5FF_55%,transparent_76%)]" />
              <div className="absolute inset-0 overflow-hidden rounded-[38%_26px_34%_26px] border border-white/90 bg-[#E5F1FE] shadow-[0_26px_70px_rgba(15,39,70,0.13)]">
                <Image
                  alt="Connected technology network representing GlobalTech's areas of work"
                  className="object-cover opacity-90"
                  fill
                  preload
                  sizes="(min-width: 1024px) 44vw, 100vw"
                  src="/images/hero/hero-technology.jpg"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-tr from-[#0F2746]/30 via-transparent to-white/25" />
              </div>
              <div className="absolute bottom-0 left-0 rounded-2xl border border-white/90 bg-white/95 px-4 py-3 shadow-[0_14px_40px_rgba(15,39,70,0.14)] sm:bottom-5 sm:-left-4">
                <p className="m-0 text-[10px] font-bold uppercase tracking-[0.12em] text-[#64748B]">Experience across</p>
                <p className="m-0 mt-1 text-sm font-semibold text-[#0F172A]">Business · software · infrastructure</p>
              </div>
              <span aria-hidden="true" className="absolute right-2 top-4 grid h-14 w-14 place-items-center rounded-full border border-white bg-white/80 text-[#087BEE] shadow-lg backdrop-blur sm:right-0 sm:top-9 sm:h-16 sm:w-16">
                <svg className="h-7 w-7 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.35]" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="2.5" />
                  <circle cx="5" cy="6" r="1.5" />
                  <circle cx="19" cy="6" r="1.5" />
                  <circle cx="5" cy="18" r="1.5" />
                  <circle cx="19" cy="18" r="1.5" />
                  <path d="m7 7 3.2 3.2m6.8-3.2-3.2 3.2M7 17l3.2-3.2m6.8 3.2-3.2-3.2" />
                </svg>
              </span>
            </div>
          </div>
        </section>

        <section aria-labelledby="experience-heading" className="bg-white/75 py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-10">
            <div className="mb-8 max-w-[700px] sm:mb-10">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#087BEE]">The work behind the team</p>
              <h2 className="m-0 text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.02] tracking-[-0.05em] text-[#111827]" id="experience-heading">
                Experience that spans the business and its technology.
              </h2>
              <p className="mb-0 mt-4 max-w-[650px] text-base leading-7 text-[#64748B] sm:text-lg sm:leading-8">
                GlobalTech&apos;s published company story names these areas as the experience behind its work.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3 md:gap-5">
              {experienceAreas.map((area) => (
                <article className="group relative overflow-hidden rounded-[22px] border border-[#DCE9F7] bg-[#F9FBFE] p-5 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(15,39,70,0.09)] sm:p-6 motion-reduce:transition-none" key={area.number}>
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#EAF3FF] text-[#087BEE] transition-colors group-hover:bg-[#087BEE] group-hover:text-white motion-reduce:transition-none">
                      <ExperienceIcon name={area.icon} />
                    </span>
                    <span className="text-xs font-semibold tracking-[0.12em] text-[#90A4BD]">{area.number}</span>
                  </div>
                  <h3 className="mb-2 mt-7 text-lg font-semibold leading-snug tracking-[-0.025em] text-[#111827] sm:text-xl">{area.title}</h3>
                  <p className="m-0 text-sm leading-6 text-[#64748B] sm:text-[15px]">{area.description}</p>
                </article>
              ))}
            </div>

          </div>
        </section>

        <section aria-labelledby="team-members-heading" className="bg-[#F8FBFF] px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <div className="mx-auto max-w-[1240px]">
            <div className="mb-9 max-w-[700px] sm:mb-12">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#087BEE]">People at GlobalTech</p>
              <h2 className="m-0 text-[clamp(2rem,4vw,3.4rem)] font-bold leading-[1.02] tracking-[-0.05em] text-[#111827]" id="team-members-heading">Our Team</h2>
              <p className="mb-0 mt-4 text-base leading-7 text-[#64748B] sm:text-lg sm:leading-8">Meet the people whose published profiles share the work behind GlobalTech.</p>
            </div>

            {departmentGroups.length ? (
              <div className="space-y-10 sm:space-y-14">
                {departmentGroups.map(([department, departmentMembers], index) => {
                  const headingId = `team-department-${index}`;
                  return (
                    <section aria-labelledby={headingId} key={department}>
                      <h3 className="mb-4 mt-0 text-2xl font-semibold tracking-[-0.04em] text-[#111827] sm:mb-5 sm:text-3xl" id={headingId}>{department}</h3>
                      <MemberCards members={departmentMembers} />
                    </section>
                  );
                })}
              </div>
            ) : <p className="m-0 text-sm leading-6 text-[#64748B]">No team profiles have been published yet.</p>}
          </div>
        </section>

        <section aria-labelledby="team-story-heading" className="px-5 py-14 sm:px-8 sm:py-18 lg:px-10 lg:py-20">
          <div className="relative mx-auto grid max-w-[1240px] gap-7 overflow-hidden rounded-[28px] bg-[#0F2746] px-6 py-8 text-white sm:px-10 sm:py-10 lg:grid-cols-[1fr_0.65fr] lg:items-center lg:px-12 lg:py-12">
            <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-[26rem] w-[26rem] rounded-full border border-white/10" />
            <div className="relative z-10 max-w-[690px]">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#8EDBFF]">Our story continues</p>
              <h2 className="m-0 text-[clamp(2rem,4vw,3.35rem)] font-bold leading-[1.02] tracking-[-0.05em]" id="team-story-heading">
                See how the people, products and purpose fit together.
              </h2>
              <p className="mb-6 mt-4 max-w-[600px] text-base leading-7 text-white/70">
                Explore GlobalTech&apos;s background, customer-first approach and the direction that guides its technology work.
              </p>
              <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-[#0F2746] transition hover:-translate-y-0.5 hover:bg-[#EAF3FF] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white" href="/about">
                Back to Company Overview
                <svg aria-hidden="true" className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]" viewBox="0 0 16 16">
                  <path d="M13.5 8h-10m4.5 4.5L3.5 8 8 3.5" />
                </svg>
              </Link>
            </div>
            <div aria-hidden="true" className="relative hidden h-[220px] lg:block">
              <Image alt="" className="h-full w-full object-contain opacity-95" height={619} sizes="(min-width: 1024px) 30vw, 0px" src="/images/services/services-ecosystem.webp" width={1100} />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
