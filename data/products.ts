export const products = [
  { slug: "oms-accounting", name: "OMS Accounting", description: "Accounting management." },
  { slug: "oms-payroll", name: "OMS Payroll", description: "Payroll management." },
  { slug: "oms-crm", name: "OMS CRM", description: "Customer relationship management." },
  { slug: "oms-pos", name: "OMS POS", description: "Point-of-sale management." },
  { slug: "oms-fb", name: "OMS F&B", description: "Food and beverage management." },
  { slug: "oms-lab", name: "OMS LAB", description: "Laboratory management." },
  { slug: "oms-fixed-assets", name: "OMS Fixed Assets", description: "Fixed asset management." },
  { slug: "hospital-manager", name: "Hospital Manager", description: "Hospital management." },
  { slug: "e-commerce", name: "E-Commerce", description: "Online commerce tools." },
  { slug: "smart-salesman", name: "Smart Salesman", description: "Sales tools for teams." },
] as const;

export type ProductSlug = (typeof products)[number]["slug"];

export function isProductSlug(value: string): value is ProductSlug {
  return products.some((product) => product.slug === value);
}

export function resolveProductSlug(value: string | string[] | undefined): ProductSlug | "" {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate && isProductSlug(candidate) ? candidate : "";
}
