import { prisma } from "@/lib/prisma";
import { descendantIds, flattenTree } from "@/lib/tree";
import { HttpError, parse } from "@/lib/api";
import { listQuery } from "./policies.js";

const named = { id: true, name: true };
const stamp = { id: true, createdAt: true, updatedAt: true };
const productBase = {
  ...stamp,
  name: true,
  slug: true,
  code: true,
  categoryId: true,
  status: true,
  category: { select: named },
};
const bannerSelect = {
  ...stamp,
  title: true,
  subtitle: true,
  image: true,
  href: true,
  visible: true,
  position: true,
};
const contains = (value) => ({ contains: value });
const search = (q, fields) => (q ? { OR: fields.map((field) => ({ [field]: contains(q) })) } : {});

async function categoryBranch(id) {
  const rows = await prisma.category.findMany({ select: { id: true, parentId: true } });
  return [...descendantIds(rows, id)];
}

/** Return a bounded, server-sorted table page for retained resource modules. */
export async function listAdmin(resource, params) {
  const p = parse(listQuery, params);
  if (!["products", "banners"].includes(resource))
    throw new HttpError(404, "Unknown admin resource");

  const isProducts = resource === "products";
  const model = isProducts ? prisma.product : prisma.banner;
  const where = isProducts
    ? {
        deletedAt: null,
        ...(p.categoryId ? { categoryId: { in: await categoryBranch(p.categoryId) } } : {}),
        ...(p.status ? { status: p.status } : {}),
        ...(p.sectionId ? { sections: { some: { valueId: p.sectionId } } } : {}),
        ...(p.q
          ? {
              OR: [
                { name: contains(p.q) },
                { slug: contains(p.q) },
                { code: contains(p.q) },
              ],
            }
          : {}),
      }
    : {
        ...(p.visible === undefined ? {} : { visible: p.visible === "1" }),
        ...search(p.q, ["title"]),
      };
  const sorts = isProducts
    ? ["createdAt", "updatedAt", "name", "status"]
    : ["position", "title", "createdAt"];
  const sort = p.sort || (isProducts ? "createdAt" : "position");
  if (!sorts.includes(sort))
    throw new HttpError(422, "Unsupported sort", { sort: [`Choose ${sorts.join(", ")}`] });
  const direction = p.sort ? p.dir : isProducts ? p.dir : "asc";
  const select = isProducts
    ? {
        ...productBase,
        images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
        sections: {
          orderBy: [{ value: { position: "asc" } }, { valueId: "asc" }],
          select: { value: { select: { id: true, value: true } } },
        },
      }
    : bannerSelect;
  const [total, rows] = await prisma.$transaction([
    model.count({ where }),
    model.findMany({
      where,
      select,
      orderBy: sort === "id" ? { id: direction } : [{ [sort]: direction }, { id: direction }],
      skip: (p.page - 1) * p.pageSize,
      take: p.pageSize,
    }),
  ]);
  return { rows, total, page: p.page, pageSize: p.pageSize };
}

/** Fetch a single editable record. */
export async function readAdmin(resource, id) {
  const specs = {
    products: {
      ...productBase,
      description: true,
      details: true,
      seoTitle: true,
      seoDescription: true,
      images: { orderBy: { position: "asc" }, select: { url: true, alt: true } },
    },
    banners: bannerSelect,
  };
  const model = { products: prisma.product, banners: prisma.banner }[resource];
  if (!model) throw new HttpError(404, "Unknown detail resource");
  const record = await model.findFirst({
    where: { id, ...(resource === "products" ? { deletedAt: null } : {}) },
    select: specs[resource],
  });
  if (!record) throw new HttpError(404, "Record not found");
  return record;
}

/** Every category for tree views and hierarchical selectors (bounded; categories are few). */
export async function categoryRows() {
  const rows = await prisma.category.findMany({
    select: {
      ...stamp,
      name: true,
      slug: true,
      code: true,
      description: true,
      image: true,
      banner: true,
      parentId: true,
      parent: { select: named },
      visible: true,
      position: true,
      _count: { select: { products: true, children: true } },
    },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    take: 5000,
  });
  return flattenTree(rows);
}
