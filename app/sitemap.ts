import type { MetadataRoute } from "next";
import type { PrismaClient } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getPublicSiteUrl } from "@/lib/globaltech-email";

export const dynamic = "force-dynamic";

const staticPaths = [
  "/",
  "/about",
  "/about/team",
  "/clients",
  "/blogs",
  "/contact",
  "/faq",
  "/products",
  "/services",
  "/team",
  "/testimonials",
  "/privacy-policy",
  "/terms-of-service",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getPublicSiteUrl();
  if (!siteUrl) return [];

  const now = new Date();
  const db = prisma as unknown as PrismaClient;
  const [products, services, posts, pages] = await Promise.all([
    db.product.findMany({
      where: { published: true, category: { visible: true } },
      select: { slug: true, updatedAt: true },
    }),
    db.service.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
    }),
    db.blogPost.findMany({
      where: { published: true, OR: [{ publishedAt: null }, { publishedAt: { lte: now } }] },
      select: { slug: true, updatedAt: true },
    }),
    db.contentPage.findMany({
      where: { kind: "CUSTOM", published: true },
      select: { slug: true, updatedAt: true },
    }),
  ]);

  const entry = (path: string, lastModified?: Date): MetadataRoute.Sitemap[number] => ({
    url: new URL(path, siteUrl).toString(),
    ...(lastModified ? { lastModified } : {}),
  });

  return [
    ...staticPaths.map((path) => entry(path)),
    ...products.map((product) => entry(`/products/${product.slug}`, product.updatedAt)),
    ...services.map((service) => entry(`/services/${service.slug}`, service.updatedAt)),
    ...posts.map((post) => entry(`/blogs/${post.slug}`, post.updatedAt)),
    ...pages.map((page) => entry(`/${page.slug}`, page.updatedAt)),
  ];
}
