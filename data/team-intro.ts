export const teamIntro = {
  eyebrow: "The people behind the work",
  heading: "Technology is a",
  highlightedHeading: "team effort.",
  description:
    "Our team brings expertise across business development, ERP, software, accounting, systems and networking.",
  teamMembers: [
    // TODO: replace with real team photos
    { name: "Team Member 1", image: "/images/team/member-1.jpg" },
    { name: "Team Member 2", image: "/images/team/member-2.jpg" },
    { name: "Team Member 3", image: "/images/team/member-3.jpg" },
    { name: "Team Member 4", image: "/images/team/member-4.jpg" },
    { name: "Team Member 5", image: "/images/team/member-5.jpg" },
    { name: "Team Member 6", image: "/images/team/member-6.jpg" },
    { name: "Team Member 7", image: "/images/team/member-7.jpg" },
    { name: "Team Member 8", image: "/images/team/member-8.jpg" },
  ],
  moreTeamMembers: 12,
  ceo: {
    name: "GlobalTech CEO",
    title: "Chief Executive Officer, GlobalTech",
    quote:
      "Technology should make good work easier. We listen closely, bring the right expertise together, and build practical solutions that support lasting progress for every organisation.",
    image: "/images/ceo.jpg",
    imageAlt: "Portrait of the GlobalTech chief executive officer",
  },
  cta: { label: "Meet our team", href: "/team" },
} as const;
