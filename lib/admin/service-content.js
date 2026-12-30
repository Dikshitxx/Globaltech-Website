import { HttpError, parse } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { containsInsensitive } from "@/lib/database-query";
import { audit } from "./rbac.js";
import { serviceBody, serviceCategoryBody, serviceIdSchema } from "./service-policies.js";

const conflict = (field, message) => new HttpError(409, message, { [field]: [message] });
const missing = (what) => new HttpError(404, `${what} not found.`);
const nullable = (value) => (value === "" || value === undefined ? null : value);

const serviceAdminSelect = {
  id: true,
  title: true,
  slug: true,
  categoryId: true,
  category: { select: { id: true, name: true, slug: true } },
  tagline: true,
  description: true,
  homeDescription: true,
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
  published: true,
  featured: true,
  position: true,
  homeIcon: true,
  homeCardWide: true,
  navIcon: true,
  images: { orderBy: [{ position: "asc" }, { id: "asc" }] },
  relatedServices: { select: { relatedServiceId: true } },
  createdAt: true,
  updatedAt: true,
};

export async function listAdminServices({ q = "", status = "all" } = {}) {
  return prisma.service.findMany({
    where: {
      ...(status === "published" ? { published: true } : status === "draft" ? { published: false } : {}),
      ...(q ? { OR: [{ title: containsInsensitive(q) }, { slug: containsInsensitive(q) }] } : {}),
    },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: serviceAdminSelect,
  });
}

export async function getAdminService(idInput) {
  const id = parse(serviceIdSchema, idInput);
  const service = await prisma.service.findUnique({ where: { id }, select: serviceAdminSelect });
  if (!service) throw missing("Service");
  return service;
}

export async function listServiceCategories() {
  return prisma.serviceCategory.findMany({
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      position: true,
      _count: { select: { services: true } },
    },
  });
}

async function categoryExists(tx, categoryId) {
  if (!(await tx.serviceCategory.findUnique({ where: { id: categoryId }, select: { id: true } })))
    throw new HttpError(422, "Choose an existing service category.", { categoryId: ["Choose an existing category"] });
}

export async function saveAdminService(req, user, idInput, input) {
  const value = parse(serviceBody, input);
  const id = idInput === undefined ? null : parse(serviceIdSchema, idInput);
  const relatedIds = [...new Set(value.relatedServiceIds)];
  if (id && relatedIds.includes(id))
    throw new HttpError(422, "A service cannot be related to itself.", { relatedServiceIds: ["Choose other services"] });

  try {
    return await prisma.$transaction(async (tx) => {
      const existing = id ? await tx.service.findUnique({ where: { id }, select: { id: true, published: true, publishedAt: true } }) : null;
      if (id && !existing) throw missing("Service");
      await categoryExists(tx, value.categoryId);
      if (relatedIds.length) {
        const found = await tx.service.count({ where: { id: { in: relatedIds } } });
        if (found !== relatedIds.length)
          throw new HttpError(422, "One or more related services no longer exist.", { relatedServiceIds: ["Reload and choose existing services"] });
      }

      const published = value.published ?? existing?.published ?? false;
      const data = {
        title: value.title,
        slug: value.slug,
        categoryId: value.categoryId,
        tagline: nullable(value.tagline),
        description: value.description,
        homeDescription: nullable(value.homeDescription),
        homeImageAlt: nullable(value.homeImageAlt),
        fullDescription: nullable(value.fullDescription),
        heroHeading: nullable(value.heroHeading),
        heroDescription: nullable(value.heroDescription),
        image: value.image,
        imageAlt: value.imageAlt,
        href: `/services/${value.slug}`,
        chips: value.chips,
        features: value.features,
        benefits: value.benefits,
        useCases: value.useCases,
        idealFor: value.idealFor,
        highlights: value.highlights,
        seoTitle: nullable(value.seoTitle),
        seoDescription: nullable(value.seoDescription),
        published,
        featured: value.featured,
        position: value.position,
        homeIcon: value.homeIcon,
        homeCardWide: value.homeCardWide,
        navIcon: value.navIcon,
        ...(published && !existing?.publishedAt ? { publishedAt: new Date() } : {}),
      };
      const service = existing
        ? await tx.service.update({ where: { id }, data, select: { id: true, title: true } })
        : await tx.service.create({ data, select: { id: true, title: true } });

      await tx.serviceImage.deleteMany({ where: { serviceId: service.id } });
      if (value.images.length)
        await tx.serviceImage.createMany({
          data: value.images.map((image, position) => ({ ...image, serviceId: service.id, position })),
        });
      await tx.serviceRelation.deleteMany({ where: { serviceId: service.id } });
      if (relatedIds.length)
        await tx.serviceRelation.createMany({
          data: relatedIds.map((relatedServiceId) => ({ serviceId: service.id, relatedServiceId })),
          skipDuplicates: true,
        });

      await audit(tx, {
        actor: user,
        req,
        action: existing ? "service.update" : "service.create",
        targetType: "service",
        targetId: service.id,
        summary: `${existing ? "Updated" : "Created"} service “${service.title}”${published ? "" : " (draft)"}`,
      });
      return service;
    });
  } catch (error) {
    if (error?.code === "P2002") throw conflict("slug", "A service with this URL slug already exists.");
    throw error;
  }
}

export async function setAdminServicePublished(req, user, idInput, published) {
  const id = parse(serviceIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const existing = await tx.service.findUnique({ where: { id }, select: { id: true, title: true, published: true, publishedAt: true } });
    if (!existing) throw missing("Service");
    const service = await tx.service.update({
      where: { id },
      data: { published, ...(published && !existing.publishedAt ? { publishedAt: new Date() } : {}) },
      select: { id: true, published: true },
    });
    await audit(tx, {
      actor: user,
      req,
      action: published ? "service.publish" : "service.unpublish",
      targetType: "service",
      targetId: id,
      summary: `${published ? "Published" : "Unpublished"} service “${existing.title}”`,
    });
    return service;
  });
}

async function moveRow(tx, model, id, direction) {
  const rows = await tx[model].findMany({ orderBy: [{ position: "asc" }, { id: "asc" }], select: { id: true } });
  const current = rows.findIndex((row) => row.id === id);
  if (current < 0) throw missing(model === "service" ? "Service" : "Category");
  const target = direction === "up" ? current - 1 : current + 1;
  if (target < 0 || target >= rows.length) return false;
  [rows[current], rows[target]] = [rows[target], rows[current]];
  for (const [index, row] of rows.entries())
    await tx[model].update({ where: { id: row.id }, data: { position: (index + 1) * 10 } });
  return true;
}

export async function moveAdminService(req, user, idInput, direction) {
  const id = parse(serviceIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const moved = await moveRow(tx, "service", id, direction);
    if (moved)
      await audit(tx, { actor: user, req, action: "service.reorder", targetType: "service", targetId: id, summary: `Moved a service ${direction}` });
    return moved;
  });
}

export async function deleteAdminService(req, user, idInput) {
  const id = parse(serviceIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const service = await tx.service.findUnique({ where: { id }, select: { id: true, title: true } });
    if (!service) throw missing("Service");
    await tx.service.delete({ where: { id } });
    await audit(tx, { actor: user, req, action: "service.delete", targetType: "service", targetId: id, summary: `Deleted service “${service.title}”` });
    return { id };
  });
}

export async function saveServiceCategory(req, user, idInput, input) {
  const value = parse(serviceCategoryBody, input);
  const id = idInput === undefined ? null : parse(serviceIdSchema, idInput);
  try {
    return await prisma.$transaction(async (tx) => {
      const existing = id ? await tx.serviceCategory.findUnique({ where: { id }, select: { id: true } }) : null;
      if (id && !existing) throw missing("Service category");
      const category = existing
        ? await tx.serviceCategory.update({ where: { id }, data: { ...value, description: nullable(value.description) }, select: { id: true, name: true } })
        : await tx.serviceCategory.create({ data: { ...value, description: nullable(value.description) }, select: { id: true, name: true } });
      await audit(tx, { actor: user, req, action: existing ? "service.category.update" : "service.category.create", targetType: "serviceCategory", targetId: category.id, summary: `${existing ? "Updated" : "Created"} service category “${category.name}”` });
      return category;
    });
  } catch (error) {
    if (error?.code === "P2002") throw conflict("slug", "A service category with this URL slug already exists.");
    throw error;
  }
}

export async function deleteServiceCategory(req, user, idInput) {
  const id = parse(serviceIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const category = await tx.serviceCategory.findUnique({
      where: { id },
      select: { id: true, name: true, _count: { select: { services: true } } },
    });
    if (!category) throw missing("Service category");
    if (category._count.services)
      throw new HttpError(409, "Move this category’s services before deleting it.");
    await tx.serviceCategory.delete({ where: { id } });
    await audit(tx, { actor: user, req, action: "service.category.delete", targetType: "serviceCategory", targetId: id, summary: `Deleted service category “${category.name}”` });
    return { id };
  });
}

export async function moveServiceCategory(req, user, idInput, direction) {
  const id = parse(serviceIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const moved = await moveRow(tx, "serviceCategory", id, direction);
    if (moved)
      await audit(tx, { actor: user, req, action: "service.category.reorder", targetType: "serviceCategory", targetId: id, summary: `Moved a service category ${direction}` });
    return moved;
  });
}
