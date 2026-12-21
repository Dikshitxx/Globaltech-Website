export const contactTeams = [
  {
    id: "sales",
    label: "Sales",
    hint: "For pricing, services, or new projects.",
  },
  {
    id: "support",
    label: "Support",
    hint: "For help with a product or service.",
  },
  {
    id: "hr",
    label: "HR and careers",
    hint: "For role and career enquiries.",
  },
  {
    id: "general",
    label: "General enquiry",
    hint: "For other questions and enquiries.",
  },
] as const;

export type ContactTeamId = (typeof contactTeams)[number]["id"];

export function isContactTeamId(value: string): value is ContactTeamId {
  return contactTeams.some((team) => team.id === value);
}

export function resolveContactTeam(value: string | string[] | undefined): ContactTeamId {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate && isContactTeamId(candidate) ? candidate : "general";
}
