import { getAllProducts } from "@/data/products.data";

export type ProductSlug = string;

export type DemoProduct = {
  slug: ProductSlug;
  name: string;
  description: string;
};

export const compatibilityProducts: DemoProduct[] = [
  {
    slug: "oms-web-erp",
    name: "OMS Web ERP",
    description: "Finance, operations, inventory, and business management.",
  },
  {
    slug: "smart-manager",
    name: "Smart Manager",
    description: "Mobile accounting activity and management reports.",
  },
  {
    slug: "oms-construction-erp",
    name: "OMS Construction ERP",
    description: "Construction project planning and management.",
  },
  {
    slug: "oms-crm",
    name: "OMS CRM",
    description: "Customer relationship management.",
  },
  {
    slug: "oms-fb",
    name: "OMS F&B",
    description: "Food and beverage management.",
  },
  {
    slug: "oms-fixed-assets",
    name: "OMS Fixed Assets",
    description: "Fixed asset management.",
  },
  {
    slug: "smart-salesman",
    name: "Smart Salesman",
    description: "Sales tools for teams.",
  },
];

export const products: DemoProduct[] = [
  ...getAllProducts().map((product) => ({
    slug: product.slug,
    name: product.name,
    description: product.shortDescription,
  })),
  ...compatibilityProducts,
];

export function isProductSlug(value: string): value is ProductSlug {
  return products.some((product) => product.slug === value);
}

export function resolveProductSlug(value: string | string[] | undefined): ProductSlug | "" {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate && isProductSlug(candidate) ? candidate : "";
}
