import "server-only";
import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import type { Product as PublicProduct, ProductFeature } from "@/data/products.data";
import { prisma } from "@/lib/prisma";
import { stringList } from "@/lib/json-values";

const db = prisma as unknown as PrismaClient;

const publicProductBaseSelect = {
  id: true,
  name: true,
  slug: true,
  category: { select: { name: true, slug: true, visible: true } },
  tagline: true,
  shortDescription: true,
  description: true,
  heroTitle: true,
  heroDescription: true,
  features: true,
  benefits: true,
  useCases: true,
  idealFor: true,
  highlights: true,
  integrations: true,
  keywords: true,
  images: { select: { role: true, src: true, alt: true, width: true, height: true } },
  featured: true,
  seoTitle: true,
  seoDescription: true,
  position: true,
} satisfies Prisma.ProductSelect;

const publicProductSelect = {
  ...publicProductBaseSelect,
  relatedProducts: {
    where: { relatedProduct: { published: true, category: { visible: true } } },
    orderBy: [{ position: "asc" as const }, { relatedProductId: "asc" as const }],
    select: { relatedProduct: { select: publicProductBaseSelect } },
  },
} satisfies Prisma.ProductSelect;

type PublicProductBaseRow = Prisma.ProductGetPayload<{ select: typeof publicProductBaseSelect }>;
type PublicProductRow = PublicProductBaseRow & {
  relatedProducts?: Array<{ relatedProduct: PublicProductBaseRow }>;
};

function publicProduct(row: PublicProductRow): PublicProduct {
  const heroImage = row.images.find((image) => image.role === "HERO");
  const cardImage = row.images.find((image) => image.role === "CARD");
  return {
    id: String(row.id),
    name: row.name,
    slug: row.slug,
    category: row.category.name,
    tagline: row.tagline,
    shortDescription: row.shortDescription,
    description: row.description,
    heroTitle: row.heroTitle,
    heroDescription: row.heroDescription,
    features: row.features as unknown as ProductFeature[],
    benefits: stringList(row.benefits),
    useCases: stringList(row.useCases),
    idealFor: stringList(row.idealFor),
    highlights: stringList(row.highlights),
    integrations: stringList(row.integrations),
    keywords: stringList(row.keywords),
    images: {
      hero: heroImage ?? { src: "", alt: "", width: 300, height: 300 },
      card: cardImage ?? { src: "", alt: "", width: 300, height: 300 },
    },
    relatedProducts: (row.relatedProducts ?? []).map((edge) => edge.relatedProduct.slug),
    featured: row.featured,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
  };
}

export async function getPublishedProducts(options: { featuredOnly?: boolean } = {}): Promise<PublicProduct[]> {
  const rows = await db.product.findMany({
    where: {
      published: true,
      category: { visible: true },
      ...(options.featuredOnly ? { featured: true } : {}),
    },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: publicProductSelect,
  });
  return rows.map(publicProduct);
}

export async function getPublishedProductBySlug(slug: string) {
  const row = await db.product.findFirst({
    where: { slug, published: true, category: { visible: true } },
    select: publicProductSelect,
  });
  if (!row) return null;
  return {
    product: publicProduct(row),
    relatedProducts: row.relatedProducts.map((edge) => publicProduct(edge.relatedProduct)),
  };
}

export async function getPublishedProductMenu() {
  const rows = await db.product.findMany({
    where: { published: true, category: { visible: true } },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { name: true, slug: true, shortDescription: true },
  });
  return rows.map((product) => ({
    title: product.name,
    description: product.shortDescription,
    icon: "product" as const,
    href: `/products/${product.slug}`,
  }));
}
