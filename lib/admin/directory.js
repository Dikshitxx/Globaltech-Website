// Public labels and allowed table controls. Data queries still enforce their own allowlists.
export const directory = {
  products: {
    name: "Products",
    one: "product",
    group: "Publishing",
    intro: "Manage GlobalTech's marketing products and their editorial content.",
    create: true,
    sorts: ["createdAt", "updatedAt", "name", "status"],
    status: ["ACTIVE", "DRAFT", "ARCHIVED"],
  },
  categories: {
    name: "Categories",
    one: "category",
    group: "Publishing",
    intro: "Organize products and control their visibility.",
    create: true,
    sorts: ["position", "name", "createdAt"],
    asc: true,
  },
  banners: {
    name: "Homepage banners",
    one: "banner",
    group: "Publishing",
    intro: "Manage homepage imagery, messaging and destination links.",
    create: true,
    sorts: ["position", "title", "createdAt"],
    asc: true,
  },
};

export const human = (value) =>
  String(value ?? "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/^./, (s) => s.toUpperCase());
export const money = (paisa) =>
  `Rs. ${new Intl.NumberFormat("en-NP", { maximumFractionDigits: 2 }).format(Number(paisa) / 100)}`;
export const date = (value) =>
  value
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Kathmandu" }).format(
        new Date(value),
      )
    : "—";
export const moment = (value) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kathmandu",
      }).format(new Date(value))
    : "—";
export function tableUrl(resource, params = {}, overrides = {}) {
  const search = new URLSearchParams(
    Object.entries({ ...params, ...overrides }).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );
  return `/admin/${resource}${search.size ? `?${search}` : ""}`;
}
