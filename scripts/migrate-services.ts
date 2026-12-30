import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { PrismaClient } from "../generated/prisma/client";
import { createPrismaClient } from "../lib/create-prisma-client.js";
import { databaseProvider } from "../lib/database-provider.js";
import { services } from "../data/services";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL must be configured.");

const prisma = createPrismaClient(connectionString) as unknown as PrismaClient;
const provider = databaseProvider(connectionString);
const slugify = (value: string) => String(value).toLowerCase().trim().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const migrationPath = path.join(
  process.cwd(),
  "app",
  "admin",
  "migrations",
  "20261223090000_services",
  "migration.sql",
);

async function main() {
  const statements = provider === "postgresql"
    ? (await readFile(migrationPath, "utf8")).split(";").map((statement) => statement.trim()).filter(Boolean)
    : [];

  await prisma.$transaction(async (tx) => {
    for (const statement of statements) await tx.$executeRawUnsafe(statement);

    for (const [position, service] of services.entries()) {
      const categorySlug = slugify(service.category);
      const category = await tx.serviceCategory.upsert({
        where: { slug: categorySlug },
        update: {},
        create: { name: service.category, slug: categorySlug, position: position * 10 },
        select: { id: true },
      });
      await tx.service.upsert({
        where: { slug: service.slug },
        update: { href: `/services/${service.slug}` },
        create: {
          title: service.title,
          slug: service.slug,
          categoryId: category.id,
          description: service.description,
          homeDescription: service.homeDescription,
          homeImageAlt: service.homeImageAlt,
          image: service.image,
          imageAlt: service.imageAlt,
          href: `/services/${service.slug}`,
          chips: service.chips,
          features: [],
          benefits: [],
          useCases: [],
          idealFor: [],
          highlights: [],
          published: true,
          publishedAt: new Date(),
          featured: true,
          position: position * 10,
          homeIcon: service.homeIcon,
          homeCardWide: service.homeCardWide,
          navIcon: service.navIcon,
          images: { create: [{ url: service.image, alt: service.imageAlt, position: 0 }] },
        },
      });
    }
  });
  console.log(`Services schema applied and ${services.length} existing services imported (safe to run again).`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Unable to migrate Services content.");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
