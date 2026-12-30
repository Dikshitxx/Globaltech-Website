import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { stringList } from "@/lib/json-values";

const db = prisma as unknown as PrismaClient;

type MenuIcon = "company" | "team" | "service" | "cloud" | "product" | "resource";
const menuIcons = new Set<MenuIcon>(["company", "team", "service", "cloud", "product", "resource"]);

const publicServiceSelect = {
  id: true,
  title: true,
  slug: true,
  tagline: true,
  description: true,
  homeDescription: true,
  homeImageAlt: true,
  fullDescription: true,
  heroHeading: true,
  heroDescription: true,
  image: true,
  imageAlt: true,
  href: true,
  chips: true,
  features: true,
  benefits: true,
  useCases: true,
  idealFor: true,
  highlights: true,
  seoTitle: true,
  seoDescription: true,
  featured: true,
  position: true,
  homeIcon: true,
  homeCardWide: true,
  navIcon: true,
  category: { select: { name: true, slug: true } },
  images: { orderBy: [{ position: "asc" as const }, { id: "asc" as const }] },
};

function present(service: Awaited<ReturnType<typeof findPublishedRows>>[number]) {
  const { category, ...record } = service;
  return {
    ...record,
    chips: stringList(record.chips),
    features: stringList(record.features),
    benefits: stringList(record.benefits),
    useCases: stringList(record.useCases),
    idealFor: stringList(record.idealFor),
    highlights: stringList(record.highlights),
    href: `/services/${record.slug}`,
    category: category.name,
    categorySlug: category.slug,
  };
}

function findPublishedRows(featuredOnly = false) {
  return db.service.findMany({
    where: { published: true, ...(featuredOnly ? { featured: true } : {}) },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: publicServiceSelect,
  });
}

export async function getPublishedServices(options: { featuredOnly?: boolean } = {}) {
  const rows = await findPublishedRows(options.featuredOnly);
  return rows.map(present);
}

export async function getPublishedServiceBySlug(slug: string) {
  const service = await db.service.findFirst({
    where: { slug, published: true },
    select: {
      ...publicServiceSelect,
      relatedServices: {
        where: { relatedService: { published: true } },
        select: { relatedService: { select: { ...publicServiceSelect } } },
      },
    },
  });
  if (!service) return null;
  const { relatedServices, ...record } = service;
  return {
    ...present(record),
    related: relatedServices
      .map(({ relatedService }) => present(relatedService))
      .sort((a, b) => a.position - b.position || a.id - b.id),
  };
}

export async function getPublishedServiceMenu() {
  const services = await db.service.findMany({
    where: { published: true },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { title: true, slug: true, description: true, tagline: true, navIcon: true },
  });
  return services.map((service) => ({
    title: service.title,
    description: service.tagline || service.description,
    icon: menuIcons.has(service.navIcon as MenuIcon) ? (service.navIcon as MenuIcon) : "service",
    href: `/services/${service.slug}`,
  }));
}

export async function getPublishedServiceLinks() {
  const services = await db.service.findMany({
    where: { published: true },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { title: true, slug: true },
  });
  return services.map(({ title, slug }) => ({ title, href: `/services/${slug}` }));
}

export async function getPublishedServiceOptions() {
  return db.service.findMany({
    where: { published: true },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { id: true, slug: true, title: true },
  });
}
