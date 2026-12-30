import { HttpError, parse } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { containsInsensitive } from "@/lib/database-query";
import { descendantIds } from "@/lib/tree";
import { audit } from "./rbac.js";
import { productBody, productIdSchema, productListQuery } from "./product-policies.js";

const missing = () => new HttpError(404, "Product not found.");
const conflict = () => new HttpError(409, "A product with this URL slug already exists.", { slug: ["Choose another URL slug."] });

const productAdminSelect = {
  id: true,
  name: true,
  slug: true,
  categoryId: true,
  category: { select: { id: true, name: true, slug: true, visible: true } },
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
  images: { orderBy: [{ role: "asc" }, { id: "asc" }] },
  relatedProducts: {
    orderBy: [{ position: "asc" }, { relatedProductId: "asc" }],
    select: { relatedProductId: true },
  },
  featured: true,
  seoTitle: true,
  seoDescription: true,
  published: true,
  publishedAt: true,
  position: true,
  createdAt: true,
  updatedAt: true,
};

async function categoryBranch(id) {
  const rows = await prisma.category.findMany({ select: { id: true, parentId: true } });
  return [...descendantIds(rows, id)];
}

export async function listAdminProducts(input = {}) {
  const params = parse(productListQuery, { ...input, ...(input.categoryId === "" ? { categoryId: undefined } : {}) });
  const where = {
    ...(params.status === "published" ? { published: true } : params.status === "draft" ? { published: false } : {}),
    ...(params.categoryId ? { categoryId: { in: await categoryBranch(params.categoryId) } } : {}),
    ...(params.q
      ? {
          OR: [
            { name: containsInsensitive(params.q) },
            { slug: containsInsensitive(params.q) },
            { tagline: containsInsensitive(params.q) },
            { shortDescription: containsInsensitive(params.q) },
          ],
        }
      : {}),
  };
  return prisma.product.findMany({
    where,
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      categoryId: true,
      category: { select: { id: true, name: true, slug: true } },
      images: { where: { role: "CARD" }, select: { src: true, alt: true, width: true, height: true } },
      published: true,
      featured: true,
      position: true,
      updatedAt: true,
    },
  });
}

export async function getAdminProduct(idInput) {
  const id = parse(productIdSchema, idInput);
  const product = await prisma.product.findUnique({ where: { id }, select: productAdminSelect });
  if (!product) throw missing();
  return product;
}

export async function listAdminProductOptions(excludeId) {
  return prisma.product.findMany({
    where: excludeId ? { id: { not: excludeId } } : undefined,
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { id: true, name: true, slug: true, published: true, position: true },
  });
}

export async function saveAdminProduct(req, user, idInput, input) {
  const value = parse(productBody, input);
  const id = idInput === undefined ? null : parse(productIdSchema, idInput);
  const relatedIds = [...new Set(value.relatedProductIds)];
  if (id && relatedIds.includes(id))
    throw new HttpError(422, "A product cannot be related to itself.", { relatedProductIds: ["Choose other products."] });

  try {
    return await prisma.$transaction(async (tx) => {
      const existing = id
        ? await tx.product.findUnique({ where: { id }, select: { id: true, name: true, published: true, publishedAt: true } })
        : null;
      if (id && !existing) throw missing();

      if (!(await tx.category.findUnique({ where: { id: value.categoryId }, select: { id: true } })))
        throw new HttpError(422, "Choose an existing category.", { categoryId: ["Choose an existing category."] });

      if (relatedIds.length) {
        const found = await tx.product.count({ where: { id: { in: relatedIds } } });
        if (found !== relatedIds.length)
          throw new HttpError(422, "One or more related products no longer exist.", { relatedProductIds: ["Reload and choose existing products."] });
      }

      const published = value.published ?? existing?.published ?? false;
      const data = {
        name: value.name,
        slug: value.slug,
        categoryId: value.categoryId,
        tagline: value.tagline,
        shortDescription: value.shortDescription,
        description: value.description,
        heroTitle: value.heroTitle,
        heroDescription: value.heroDescription,
        features: value.features,
        benefits: value.benefits,
        useCases: value.useCases,
        idealFor: value.idealFor,
        highlights: value.highlights,
        integrations: value.integrations,
        keywords: value.keywords,
        featured: value.featured,
        seoTitle: value.seoTitle,
        seoDescription: value.seoDescription,
        published,
        position: value.position,
        ...(published && !existing?.publishedAt ? { publishedAt: new Date() } : {}),
      };
      const product = existing
        ? await tx.product.update({ where: { id }, data, select: { id: true, name: true } })
        : await tx.product.create({ data, select: { id: true, name: true } });

      await tx.productImage.deleteMany({ where: { productId: product.id } });
      await tx.productImage.createMany({
        data: [
          { ...value.images.hero, role: "HERO", productId: product.id },
          { ...value.images.card, role: "CARD", productId: product.id },
        ],
      });
      await tx.productRelation.deleteMany({ where: { productId: product.id } });
      if (relatedIds.length)
        await tx.productRelation.createMany({
          data: relatedIds.map((relatedProductId, position) => ({ productId: product.id, relatedProductId, position })),
          skipDuplicates: true,
        });

      await audit(tx, {
        actor: user,
        req,
        action: existing ? "product.update" : "product.create",
        targetType: "product",
        targetId: product.id,
        summary: `${existing ? "Updated" : "Created"} product “${product.name}”${published ? "" : " (draft)"}`,
      });
      return product;
    });
  } catch (error) {
    if (error?.code === "P2002") throw conflict();
    throw error;
  }
}

export async function setAdminProductPublished(req, user, idInput, published) {
  const id = parse(productIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const existing = await tx.product.findUnique({ where: { id }, select: { id: true, name: true, publishedAt: true } });
    if (!existing) throw missing();
    const product = await tx.product.update({
      where: { id },
      data: { published, ...(published && !existing.publishedAt ? { publishedAt: new Date() } : {}) },
      select: { id: true, published: true },
    });
    await audit(tx, {
      actor: user,
      req,
      action: published ? "product.publish" : "product.unpublish",
      targetType: "product",
      targetId: id,
      summary: `${published ? "Published" : "Unpublished"} product “${existing.name}”`,
    });
    return product;
  });
}

export async function moveAdminProduct(req, user, idInput, direction) {
  const id = parse(productIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const rows = await tx.product.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }], select: { id: true } });
    const current = rows.findIndex((row) => row.id === id);
    if (current < 0) throw missing();
    const target = direction === "up" ? current - 1 : current + 1;
    if (target < 0 || target >= rows.length) return false;
    [rows[current], rows[target]] = [rows[target], rows[current]];
    for (const [index, row] of rows.entries())
      await tx.product.update({ where: { id: row.id }, data: { position: index + 1 } });
    await audit(tx, { actor: user, req, action: "product.reorder", targetType: "product", targetId: id, summary: `Moved a product ${direction}` });
    return true;
  });
}

export async function deleteAdminProduct(req, user, idInput) {
  const id = parse(productIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id }, select: { id: true, name: true } });
    if (!product) throw missing();
    await audit(tx, { actor: user, req, action: "product.delete", targetType: "product", targetId: id, summary: `Deleted product “${product.name}”` });
    await tx.product.delete({ where: { id } });
    return { id };
  });
}
