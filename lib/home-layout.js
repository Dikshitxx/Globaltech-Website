const DEFAULT_SECTIONS = [
  ["about", "About GlobalTech"],
  ["clients", "Our clients"],
  ["services", "Services"],
  ["products", "Products"],
  ["faq", "Frequently asked questions"],
  ["blog", "Latest insights"],
  ["testimonials", "Testimonials"],
];

/** Default layout used until the optional layout setting is available in the generated client. */
export async function readLayout(_db, { listed } = {}) {
  return DEFAULT_SECTIONS.map(([key, title], index) => ({
    key,
    kind: "fixed",
    label: title,
    title,
    visible: true,
    position: (index + 1) * 10,
    ...(key === "products" ? { products: Array.isArray(listed) ? listed.length : 0 } : {}),
  }));
}
