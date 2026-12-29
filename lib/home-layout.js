export const HOME_SECTIONS = [
  { key: "clients", label: "Our clients" },
  { key: "about", label: "About GlobalTech" },
  { key: "products", label: "Products" },
  { key: "services", label: "Services" },
  { key: "blog", label: "Latest insights" },
  { key: "testimonials", label: "Testimonials" },
  { key: "faq", label: "Frequently asked questions" },
];

const defaults = HOME_SECTIONS.map(({ key, label }, index) => ({
  key,
  kind: "fixed",
  label,
  title: label,
  visible: true,
  position: (index + 1) * 10,
}));

/** Read the saved order and visibility of the existing homepage section slots. */
/** @param {any} db @returns {Promise<Array<{key: string, kind: string, label: string, title: string, visible: boolean, position: number}>>} */
export async function readLayout(db) {
  if (!db?.homeSection?.findMany) return defaults;
  const rows = await db.homeSection.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
  const saved = new Map(rows.map((row) => [row.key, row]));
  const merged = HOME_SECTIONS.map(({ key, label }, index) => {
    const row = saved.get(key);
    return {
      key,
      kind: "fixed",
      label,
      title: label,
      visible: row?.visible ?? true,
      position: row?.position ?? (index + 1) * 10,
    };
  });
  return merged.sort((a, b) => a.position - b.position || HOME_SECTIONS.findIndex((section) => section.key === a.key) - HOME_SECTIONS.findIndex((section) => section.key === b.key));
}

export function defaultLayout() {
  return defaults.map((item) => ({ ...item }));
}
