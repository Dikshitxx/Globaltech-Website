import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import path from "node:path";
import dotenv from "dotenv";
import { Prisma as MySqlPrisma, PrismaClient as MySqlClient } from "../generated/prisma-mysql/client";
import type { PrismaClient as PostgreSqlClient } from "../generated/prisma/client";
import { getDemoBlogPostsForImport } from "../data/blog-posts";
import { createPrismaClient } from "../lib/create-prisma-client.js";

dotenv.config({ path: ".env.mysql.local" });
dotenv.config({ path: ".env.postgres-source.local" });

const sourceUrl = process.env.PHASE4_POSTGRES_SOURCE_URL;
const targetUrl = process.env.MYSQL_DATABASE_URL;
if (!sourceUrl || !targetUrl) {
  throw new Error("PHASE4_POSTGRES_SOURCE_URL and MYSQL_DATABASE_URL must be configured in the ignored local environment files.");
}

function assertLocalDatabase(url: string, expected: { protocol: string; host: string; port: string; database: string; username: string }, label: string) {
  const parsed = new URL(url);
  if (
    parsed.protocol !== expected.protocol ||
    !["127.0.0.1", "localhost", "::1"].includes(parsed.hostname) ||
    parsed.hostname !== expected.host ||
    parsed.port !== expected.port ||
    parsed.pathname.slice(1) !== expected.database ||
    decodeURIComponent(parsed.username) !== expected.username
  ) {
    throw new Error(`${label} must point to the expected isolated localhost database.`);
  }
}

assertLocalDatabase(sourceUrl, {
  protocol: "postgresql:",
  host: "127.0.0.1",
  port: "55433",
  database: "globaltech_phase1_test",
  username: "postgres",
}, "PostgreSQL source");
assertLocalDatabase(targetUrl, {
  protocol: "mysql:",
  host: "127.0.0.1",
  port: "3306",
  database: "globaltech_mysql_test",
  username: "globaltech_admin",
}, "MySQL target");

const source = createPrismaClient(sourceUrl) as unknown as PostgreSqlClient;
const target = createPrismaClient(targetUrl) as unknown as MySqlClient;
const demoSlugs = getDemoBlogPostsForImport().map((post) => post.slug);

function normalized(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(normalized);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, nested]) => [key, normalized(nested)]),
    );
  }
  return value;
}

function assertSame(label: string, actual: unknown, expected: unknown) {
  assert.deepEqual(normalized(actual), normalized(expected), `${label} differs from its PostgreSQL source row.`);
}

async function assetExists(url: string | null | undefined) {
  if (!url || /^https?:\/\//i.test(url)) return true;
  const relative = decodeURIComponent(url.split(/[?#]/, 1)[0]).replace(/^\/+/, "");
  const publicRoot = path.resolve(process.cwd(), "public");
  const filePath = path.resolve(publicRoot, relative);
  if (!filePath.startsWith(`${publicRoot}${path.sep}`)) throw new Error(`Asset path escapes public/: ${url}`);
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const [serviceCategories, services, serviceImages, serviceRelations, demoPosts] = await Promise.all([
    source.serviceCategory.findMany({ orderBy: { id: "asc" } }),
    source.service.findMany({ orderBy: { id: "asc" } }),
    source.serviceImage.findMany({ orderBy: { id: "asc" } }),
    source.serviceRelation.findMany({ orderBy: [{ serviceId: "asc" }, { relatedServiceId: "asc" }] }),
    source.blogPost.findMany({ where: { slug: { in: demoSlugs } }, include: { tags: true }, orderBy: { id: "asc" } }),
  ]);

  if (demoPosts.length !== demoSlugs.length) {
    throw new Error(`Expected ${demoSlugs.length} canonical demo posts in the PostgreSQL source; found ${demoPosts.length}.`);
  }
  if (demoPosts.some((post) => post.published || post.authorId !== null)) {
    throw new Error("Canonical demo posts must be drafts without an author reference before import.");
  }

  const demoCategoryIds = [...new Set(demoPosts.flatMap((post) => post.categoryId === null ? [] : [post.categoryId]))];
  const demoTags = new Map(demoPosts.flatMap((post) => post.tags).map((tag) => [tag.id, tag]));
  const blogCategories = demoCategoryIds.length
    ? await source.blogCategory.findMany({ where: { id: { in: demoCategoryIds } }, orderBy: { id: "asc" } })
    : [];
  const blogTags = [...demoTags.values()].sort((left, right) => left.id - right.id);

  const assetUrls = [
    ...services.map((service) => service.image),
    ...serviceImages.map((image) => image.url),
    ...demoPosts.flatMap((post) => [post.featuredImage, post.ogImage]),
  ];
  const missingAssets: string[] = [];
  for (const url of assetUrls) {
    if (url && !(await assetExists(url))) missingAssets.push(url);
  }

  const result = await target.$transaction(async (tx) => {
    const existingServiceCategories = await tx.serviceCategory.findMany({ select: { id: true } });
    const existingServices = await tx.service.findMany({ select: { id: true } });
    const existingServiceImages = await tx.serviceImage.findMany({ select: { id: true } });
    const existingBlogCategories = await tx.blogCategory.findMany({ select: { id: true } });
    const existingBlogTags = await tx.blogTag.findMany({ select: { id: true } });
    const existingBlogPosts = await tx.blogPost.findMany({ select: { id: true, slug: true } });

    const allowedIds = (rows: Array<{ id: number }>) => new Set(rows.map((row) => row.id));
    const assertNoUnexpectedIds = (label: string, existing: Array<{ id: number }>, allowed: Array<{ id: number }>) => {
      const allowedSet = allowedIds(allowed);
      const unexpected = existing.filter((row) => !allowedSet.has(row.id));
      if (unexpected.length) throw new Error(`${label} contains ${unexpected.length} target-only rows; refusing to mix or overwrite content.`);
    };

    assertNoUnexpectedIds("ServiceCategory", existingServiceCategories, serviceCategories);
    assertNoUnexpectedIds("Service", existingServices, services);
    assertNoUnexpectedIds("ServiceImage", existingServiceImages, serviceImages);
    assertNoUnexpectedIds("BlogCategory", existingBlogCategories, blogCategories);
    assertNoUnexpectedIds("BlogTag", existingBlogTags, blogTags);
    const allowedPostSlugs = new Set(demoSlugs);
    if (existingBlogPosts.some((post) => !allowedPostSlugs.has(post.slug))) {
      throw new Error("BlogPost contains target-only rows; refusing to import over or mix non-demo content.");
    }

    let created = 0;
    let alreadyPresent = 0;

    for (const category of serviceCategories) {
      const existing = await tx.serviceCategory.findUnique({ where: { id: category.id } });
      if (!existing) {
        await tx.serviceCategory.create({ data: category });
        created += 1;
      } else {
        assertSame(`ServiceCategory ${category.id}`, existing, category);
        alreadyPresent += 1;
      }
    }

    for (const service of services) {
      const existing = await tx.service.findUnique({ where: { id: service.id } });
      if (!existing) {
        const data = {
          ...service,
          chips: service.chips as unknown as MySqlPrisma.InputJsonValue,
          features: service.features as unknown as MySqlPrisma.InputJsonValue,
          benefits: service.benefits as unknown as MySqlPrisma.InputJsonValue,
          useCases: service.useCases as unknown as MySqlPrisma.InputJsonValue,
          idealFor: service.idealFor as unknown as MySqlPrisma.InputJsonValue,
          highlights: service.highlights as unknown as MySqlPrisma.InputJsonValue,
        } as unknown as MySqlPrisma.ServiceUncheckedCreateInput;
        await tx.service.create({ data });
        created += 1;
      } else {
        assertSame(`Service ${service.id}`, existing, service);
        alreadyPresent += 1;
      }
    }

    for (const image of serviceImages) {
      const existing = await tx.serviceImage.findUnique({ where: { id: image.id } });
      if (!existing) {
        await tx.serviceImage.create({ data: image });
        created += 1;
      } else {
        assertSame(`ServiceImage ${image.id}`, existing, image);
        alreadyPresent += 1;
      }
    }

    for (const relation of serviceRelations) {
      const where = { serviceId_relatedServiceId: { serviceId: relation.serviceId, relatedServiceId: relation.relatedServiceId } };
      const existing = await tx.serviceRelation.findUnique({ where });
      if (!existing) {
        await tx.serviceRelation.create({ data: relation });
        created += 1;
      } else {
        assertSame(`ServiceRelation ${relation.serviceId}/${relation.relatedServiceId}`, existing, relation);
        alreadyPresent += 1;
      }
    }

    for (const category of blogCategories) {
      const existing = await tx.blogCategory.findUnique({ where: { id: category.id } });
      if (!existing) {
        await tx.blogCategory.create({ data: category });
        created += 1;
      } else {
        assertSame(`BlogCategory ${category.id}`, existing, category);
        alreadyPresent += 1;
      }
    }

    for (const tag of blogTags) {
      const existing = await tx.blogTag.findUnique({ where: { id: tag.id } });
      if (!existing) {
        await tx.blogTag.create({ data: tag });
        created += 1;
      } else {
        assertSame(`BlogTag ${tag.id}`, existing, tag);
        alreadyPresent += 1;
      }
    }

    for (const post of demoPosts) {
      const { tags, ...postData } = post;
      const existing = await tx.blogPost.findUnique({ where: { id: post.id }, include: { tags: true } });
      if (!existing) {
        const { authorId, ...scalarData } = postData;
        if (authorId !== null) throw new Error(`Demo post ${post.id} has an author that was not approved for transfer.`);
        await tx.blogPost.create({ data: scalarData as unknown as MySqlPrisma.BlogPostUncheckedCreateInput });
        if (tags.length) {
          await tx.blogPost.update({
            where: { id: post.id },
            data: { tags: { connect: tags.map((tag) => ({ id: tag.id })) } },
          });
        }
        created += 1;
      } else {
        const { tags: existingTags, ...existingScalar } = existing;
        assertSame(`BlogPost ${post.id}`, existingScalar, postData);
        assertSame(`BlogPost ${post.id} tags`, existingTags.map((tag) => tag.id).sort((a, b) => a - b), tags.map((tag) => tag.id).sort((a, b) => a - b));
        alreadyPresent += 1;
      }
    }

    const [serviceCategoryCount, serviceCount, serviceImageCount, serviceRelationCount, blogCategoryCount, blogTagCount, demoPostCount] = await Promise.all([
      tx.serviceCategory.count(), tx.service.count(), tx.serviceImage.count(), tx.serviceRelation.count(),
      tx.blogCategory.count(), tx.blogTag.count(), tx.blogPost.count({ where: { slug: { in: demoSlugs } } }),
    ]);
    const counts = {
      serviceCategories: serviceCategoryCount,
      services: serviceCount,
      serviceImages: serviceImageCount,
      serviceRelations: serviceRelationCount,
      blogCategories: blogCategoryCount,
      blogTags: blogTagCount,
      demoBlogPosts: demoPostCount,
    };
    const expected = {
      serviceCategories: serviceCategories.length,
      services: services.length,
      serviceImages: serviceImages.length,
      serviceRelations: serviceRelations.length,
      blogCategories: blogCategories.length,
      blogTags: blogTags.length,
      demoBlogPosts: demoPosts.length,
    };
    assertSame("Imported content row counts", counts, expected);

    return { created, alreadyPresent, counts, missingAssets: [...new Set(missingAssets)] };
  }, { timeout: 120_000 });

  console.log("Isolated PostgreSQL-to-MySQL content import verified:");
  console.log(JSON.stringify(result, null, 2));
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Unable to import isolated PostgreSQL content.");
    process.exitCode = 1;
  })
  .finally(async () => {
    await Promise.all([source.$disconnect(), target.$disconnect()]);
  });
