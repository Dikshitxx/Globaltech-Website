import assert from "node:assert/strict";
import test from "node:test";
import type { PrismaClient } from "../generated/prisma-mysql/client";
import { createPrismaClient } from "../lib/create-prisma-client.js";

const mysqlTestDatabaseUrl = process.env.PHASE4_MYSQL_TEST_DATABASE_URL;
const testDatabaseUrl = mysqlTestDatabaseUrl || process.env.PHASE4_TEST_DATABASE_URL;
if (testDatabaseUrl) {
  const target = new URL(testDatabaseUrl);
  const expectedDatabase = mysqlTestDatabaseUrl ? "globaltech_mysql_test" : "globaltech_phase4_test";
  if (
    target.protocol !== "mysql:" ||
    target.pathname.slice(1) !== expectedDatabase ||
    !["127.0.0.1", "localhost", "::1"].includes(target.hostname)
  ) {
    throw new Error(`MySQL test URL must use MySQL protocol and target localhost/${expectedDatabase}.`);
  }
}

test("MySQL-compatible JSON fields, case-insensitive search and row locks work", { skip: !testDatabaseUrl }, async (t) => {
  process.env.DATABASE_URL = testDatabaseUrl!;
  const db = createPrismaClient(testDatabaseUrl!) as unknown as PrismaClient;
  t.after(async () => {
    await db.$disconnect();
    const { prisma } = await import("../lib/prisma.js");
    await (prisma as unknown as PrismaClient).$disconnect();
  });

  const suffix = crypto.randomUUID().slice(0, 10);
  const categorySlug = `phase4-mysql-${suffix}`;
  const serviceCategorySlug = `phase4-mysql-service-${suffix}`;
  let productId: number | undefined;
  let serviceId: number | undefined;
  let categoryId: number | undefined;
  let serviceCategoryId: number | undefined;
  let userId: number | undefined;
  let lockKey: string | undefined;
  try {
    const user = await db.user.create({
      data: {
        firstName: "MariaDB",
        lastName: "Integration Test",
        email: `phase4-${suffix}@example.test`,
        phone: `+phase4-${suffix}`,
        countryCode: "+1",
        number: suffix,
        passwordHash: "unused-in-test",
        role: "ADMIN",
        isSuperAdmin: true,
        isVerified: true,
      },
    });
    userId = user.id;

    const category = await db.category.create({ data: { name: `MariaDB ${suffix}`, slug: categorySlug } });
    categoryId = category.id;
    const serviceCategory = await db.serviceCategory.create({
      data: { name: `MariaDB Services ${suffix}`, slug: serviceCategorySlug },
    });
    serviceCategoryId = serviceCategory.id;

    const [{ saveAdminProduct, listAdminProducts }, { saveAdminService, listAdminServices }, { lockDatabaseKey }] = await Promise.all([
      import("../lib/admin/product-content.js"),
      import("../lib/admin/service-content.js"),
      import("../lib/database-locks.js"),
    ]);
    const productData = {
      name: `MariaDB Probe ${suffix}`,
      slug: `phase4-mysql-product-${suffix}`,
      categoryId: category.id,
      tagline: "JSON compatibility probe",
      shortDescription: "MySQL adapter integration test",
      description: "Temporary isolated test record",
      heroTitle: "MariaDB Probe",
      heroDescription: "Testing JSON array persistence",
      features: [{ title: "Feature", description: "JSON object", details: ["kept"] }],
      benefits: ["JSON benefit"],
      useCases: ["JSON use case"],
      idealFor: ["JSON audience"],
      highlights: ["JSON highlight"],
      integrations: ["JSON integration"],
      keywords: ["MariaDB", suffix],
      images: {
        hero: { src: "/images/phase4-hero.webp", alt: "Hero", width: 32, height: 24 },
        card: { src: "/images/phase4-card.webp", alt: "Card", width: 32, height: 24 },
      },
      relatedProductIds: [],
      featured: false,
      position: 0,
      seoTitle: "MariaDB Probe",
      seoDescription: "Temporary isolated test record",
    };
    const product = await saveAdminProduct(undefined, user, undefined, productData);
    productId = product.id;

    const serviceData = {
      title: `MariaDB Service ${suffix}`,
      slug: `phase4-mysql-service-${suffix}`,
      categoryId: serviceCategory.id,
      description: "Temporary isolated test record",
      image: "/images/phase4-test.webp",
      chips: ["JSON chip"],
      features: ["JSON feature"],
      benefits: ["JSON benefit"],
      useCases: ["JSON use case"],
      idealFor: ["JSON audience"],
      highlights: ["JSON highlight"],
      relatedServiceIds: [],
    };
    const service = await saveAdminService(undefined, user, undefined, serviceData);
    serviceId = service.id;

    const storedProduct = await db.product.findUniqueOrThrow({ where: { id: product.id } });
    const storedService = await db.service.findUniqueOrThrow({ where: { id: service.id } });
    assert.deepEqual(storedProduct.benefits, ["JSON benefit"]);
    assert.deepEqual(storedProduct.features, [{ title: "Feature", description: "JSON object", details: ["kept"] }]);
    assert.deepEqual(storedService.chips, ["JSON chip"]);
    assert.deepEqual(storedService.highlights, ["JSON highlight"]);

    const productMatches = await listAdminProducts({ q: `mariadb probe ${suffix}` });
    const serviceMatches = await listAdminServices({ q: `mariadb service ${suffix}` });
    assert.equal(productMatches.some((row: { id: number }) => row.id === product.id), true);
    assert.equal(serviceMatches.some((row: { id: number }) => row.id === service.id), true);

    await saveAdminProduct(undefined, user, product.id, { ...productData, benefits: ["Updated JSON benefit"] });
    await saveAdminService(undefined, user, service.id, { ...serviceData, chips: ["Updated JSON chip"] });
    assert.deepEqual((await db.product.findUniqueOrThrow({ where: { id: product.id } })).benefits, ["Updated JSON benefit"]);
    assert.deepEqual((await db.service.findUniqueOrThrow({ where: { id: service.id } })).chips, ["Updated JSON chip"]);

    lockKey = `phase4-test-${suffix}`;
    await db.$transaction((tx) => lockDatabaseKey(tx, lockKey));
    await db.databaseLock.delete({ where: { key: lockKey } });
  } finally {
    if (lockKey) await db.databaseLock.deleteMany({ where: { key: lockKey } });
    if (userId) await db.auditLog.deleteMany({ where: { actorId: userId } });
    if (productId) await db.product.delete({ where: { id: productId } });
    if (serviceId) await db.service.delete({ where: { id: serviceId } });
    if (categoryId) await db.category.delete({ where: { id: categoryId } });
    if (serviceCategoryId) await db.serviceCategory.delete({ where: { id: serviceCategoryId } });
    if (userId) await db.user.delete({ where: { id: userId } });
  }
});
