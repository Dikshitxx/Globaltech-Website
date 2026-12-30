import "dotenv/config";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { Prisma, PrismaClient } from "../generated/prisma/client";
import { createPrismaClient } from "../lib/create-prisma-client.js";
import { databaseProvider } from "../lib/database-provider.js";
import { getAllProducts } from "../data/products.data";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL must be configured.");

const prisma = createPrismaClient(connectionString) as unknown as PrismaClient;
const provider = databaseProvider(connectionString);
const migrationPath = path.join(
  process.cwd(),
  "app",
  "admin",
  "migrations",
  "20261224090000_products_categories",
  "migration.sql",
);
const unverifiedCopyPattern = /does not specify|appears in the GlobalTech product portfolio|the supplied company profile|the company profile does not|the company profile lists/i;

function migrationStatements(sql: string) {
  const statements = sql.match(/DO \$\$[\s\S]*?\$\$;|[^;]+;/g) ?? [];
  if (!statements.length) throw new Error("The Products migration contains no SQL statements.");
  return statements.map((statement) => statement.trim()).filter(Boolean);
}

function normalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, nested]) => [key, normalize(nested)]),
    );
  }
  return value;
}

function equal(left: unknown, right: unknown) {
  return JSON.stringify(normalize(left)) === JSON.stringify(normalize(right));
}

async function main() {
  const products = getAllProducts();
  const selfRelated = products.find((product) => product.relatedProducts.includes(product.slug));
  if (selfRelated) {
    throw new Error(`Product ${selfRelated.slug} cannot be related to itself.`);
  }
  const needsReview = products.find((product) => unverifiedCopyPattern.test(JSON.stringify(product)));
  if (needsReview) {
    throw new Error(
      `Product copy for ${needsReview.slug} contains source-gap language. Review the actual product details before importing or publishing it.`,
    );
  }
  if (products.length !== 6) {
    throw new Error(`Expected the six existing public products; found ${products.length}. No records were changed.`);
  }

  const sql = provider === "postgresql" ? await readFile(migrationPath, "utf8") : "";
  const summary = await prisma.$transaction(async (tx) => {
    const serviceCountBefore = await tx.service.count();
    let categoryCountBefore = 0;
    let existingProductCount = 0;

    if (provider === "postgresql") {
      const currentTables = await tx.$queryRaw<Array<{ categories: string | null; products: string | null }>>`
        SELECT to_regclass('"Category"')::text AS categories, to_regclass('"Product"')::text AS products
      `;
      categoryCountBefore = currentTables[0]?.categories ? await tx.category.count() : 0;
      existingProductCount = currentTables[0]?.products ? await tx.product.count() : 0;
      for (const statement of migrationStatements(sql)) {
        await tx.$executeRawUnsafe(statement);
      }
    } else {
      categoryCountBefore = await tx.category.count();
      existingProductCount = await tx.product.count();
    }

    const categoryIds = new Map<string, number>();
    for (const [position, product] of products.entries()) {
      const categorySlug = product.category
        .toLowerCase()
        .trim()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      if (categoryIds.has(categorySlug)) continue;

      const existing = await tx.category.findUnique({
        where: { slug: categorySlug },
        select: { id: true, name: true },
      });
      if (existing && existing.name !== product.category) {
        throw new Error(
          `Category slug “${categorySlug}” is already assigned to “${existing.name}”; expected “${product.category}”. No product data was imported.`,
        );
      }
      const category = existing ?? await tx.category.create({
        data: { name: product.category, slug: categorySlug, position: (position + 1) * 10 },
        select: { id: true },
      });
      categoryIds.set(categorySlug, category.id);
    }

    if (existingProductCount === 0) {
      const productIds = new Map<string, number>();
      for (const [position, product] of products.entries()) {
        const categorySlug = product.category
          .toLowerCase()
          .trim()
          .normalize("NFKD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        const categoryId = categoryIds.get(categorySlug);
        if (!categoryId) throw new Error(`Unable to map product category “${product.category}”.`);

        const created = await tx.product.create({
          data: {
            name: product.name,
            slug: product.slug,
            categoryId,
            tagline: product.tagline,
            shortDescription: product.shortDescription,
            description: product.description,
            heroTitle: product.heroTitle,
            heroDescription: product.heroDescription,
            features: product.features as Prisma.InputJsonValue,
            benefits: product.benefits,
            useCases: product.useCases,
            idealFor: product.idealFor,
            highlights: product.highlights,
            integrations: product.integrations,
            keywords: product.keywords,
            featured: product.featured,
            seoTitle: product.seoTitle,
            seoDescription: product.seoDescription,
            published: true,
            publishedAt: new Date(),
            position: (position + 1) * 10,
            images: {
              create: [
                { role: "HERO", ...product.images.hero },
                { role: "CARD", ...product.images.card },
              ],
            },
          },
          select: { id: true, slug: true },
        });
        productIds.set(created.slug, created.id);
      }

      const missingRelated: string[] = [];
      for (const product of products) {
        const productId = productIds.get(product.slug);
        if (!productId) continue;
        const related = product.relatedProducts.flatMap((slug, position) => {
          const relatedProductId = productIds.get(slug);
          if (!relatedProductId) {
            missingRelated.push(`${product.slug} → ${slug}`);
            return [];
          }
          return [{ productId, relatedProductId, position }];
        });
        if (related.length) await tx.productRelation.createMany({ data: related, skipDuplicates: true });
      }
      if (missingRelated.length) {
        console.warn(`Skipped missing related product references: ${missingRelated.join(", ")}`);
      }
    } else {
      const seededSlugs = await tx.product.findMany({
        where: { slug: { in: products.map((product) => product.slug) } },
        select: { slug: true },
      });
      const found = new Set(seededSlugs.map((product) => product.slug));
      const missing = products.filter((product) => !found.has(product.slug)).map((product) => product.slug);
      if (missing.length) {
        throw new Error(
          `Products already exist, but these source slugs are missing: ${missing.join(", ")}. Refusing to overwrite or merge partial records.`,
        );
      }
    }

    const imported = await tx.product.findMany({
      where: { slug: { in: products.map((product) => product.slug) } },
      select: {
        name: true,
        slug: true,
        category: { select: { name: true } },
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
        featured: true,
        seoTitle: true,
        seoDescription: true,
        published: true,
        position: true,
        images: { select: { role: true, src: true, alt: true, width: true, height: true } },
        relatedProducts: {
          orderBy: [{ position: "asc" }, { relatedProductId: "asc" }],
          select: { relatedProduct: { select: { slug: true } } },
        },
      },
    });
    if (imported.length !== products.length) {
      throw new Error(`Migration verification found ${imported.length} of ${products.length} products.`);
    }

    const bySlug = new Map(imported.map((product) => [product.slug, product]));
    const mismatches: string[] = [];
    for (const [position, source] of products.entries()) {
      const saved = bySlug.get(source.slug);
      if (!saved) {
        mismatches.push(`${source.slug}: missing record`);
        continue;
      }
      const checks: Array<[string, unknown, unknown]> = [
        ["name", saved.name, source.name],
        ["category", saved.category.name, source.category],
        ["tagline", saved.tagline, source.tagline],
        ["shortDescription", saved.shortDescription, source.shortDescription],
        ["description", saved.description, source.description],
        ["heroTitle", saved.heroTitle, source.heroTitle],
        ["heroDescription", saved.heroDescription, source.heroDescription],
        ["features", saved.features, source.features],
        ["benefits", saved.benefits, source.benefits],
        ["useCases", saved.useCases, source.useCases],
        ["idealFor", saved.idealFor, source.idealFor],
        ["highlights", saved.highlights, source.highlights],
        ["integrations", saved.integrations, source.integrations],
        ["keywords", saved.keywords, source.keywords],
        ["featured", saved.featured, source.featured],
        ["seoTitle", saved.seoTitle, source.seoTitle],
        ["seoDescription", saved.seoDescription, source.seoDescription],
      ];
      for (const [field, actual, expected] of checks) {
        if (!equal(actual, expected)) mismatches.push(`${source.slug}: ${field}`);
      }
      if (!saved.published) mismatches.push(`${source.slug}: not published`);
      if (saved.position !== (position + 1) * 10 && existingProductCount === 0) {
        mismatches.push(`${source.slug}: position`);
      }

      const images = new Map(saved.images.map((image) => [image.role.toLowerCase(), image]));
      for (const [role, expected] of Object.entries(source.images)) {
        const image = images.get(role);
        if (!image || !equal(
          { src: image.src, alt: image.alt, width: image.width, height: image.height },
          expected,
        )) mismatches.push(`${source.slug}: ${role} image`);
      }
      const relatedSlugs = saved.relatedProducts.map((edge) => edge.relatedProduct.slug);
      if (existingProductCount === 0 && !equal(relatedSlugs, source.relatedProducts)) {
        mismatches.push(`${source.slug}: related products`);
      }
    }
    if (mismatches.length) {
      throw new Error(`Migration verification failed: ${mismatches.join("; ")}`);
    }

    const serviceCountAfter = await tx.service.count();
    const categoryCountAfter = await tx.category.count();
    if (serviceCountAfter !== serviceCountBefore) {
      throw new Error(`Service count changed from ${serviceCountBefore} to ${serviceCountAfter}.`);
    }

    return {
      products: imported.length,
      productCategories: categoryIds.size,
      categoriesBefore: categoryCountBefore,
      categoriesAfter: categoryCountAfter,
      servicesVerifiedUnchanged: serviceCountAfter,
    };
  }, { timeout: 60_000 });

  console.log("Products schema and data migration verified:");
  console.log(JSON.stringify(summary, null, 2));
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Unable to migrate Products and Categories.");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
