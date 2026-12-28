const portraitPlaceholder = "/noimageimage.svg";

export const teamIntro = {
  eyebrow: "The people behind the work",
  heading: "Technology is a",
  highlightedHeading: "team effort.",
  description:
    "Our team brings expertise across business development, ERP, software, accounting, systems and networking.",
  teamMembers: [
    { name: "Team Member 1", image: portraitPlaceholder },
    { name: "Team Member 2", image: portraitPlaceholder },
    { name: "Team Member 3", image: portraitPlaceholder },
    { name: "Team Member 4", image: portraitPlaceholder },
    { name: "Team Member 5", image: portraitPlaceholder },
    { name: "Team Member 6", image: portraitPlaceholder },
    { name: "Team Member 7", image: portraitPlaceholder },
    { name: "Team Member 8", image: portraitPlaceholder },
  ],
  moreTeamMembers: 12,
  ceo: {
    name: "Sanjaya Rauniyar",
    title: "Chief Executive Officer, GlobalTech",
    quote:
      "Technology should make good work easier. We listen closely, bring the right expertise together, and build practical solutions that support lasting progress for every organisation.",
    image: "/ceoimage3.png",
    imageAlt: "Portrait of GlobalTech's Chief Executive Officer",
  },
  cta: { label: "Meet our team", href: "/team" },
} as const;
