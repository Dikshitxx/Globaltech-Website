import { prisma } from "@/lib/prisma";
import { flattenTree } from "@/lib/tree";
import { HttpError, parse } from "@/lib/api";
import { listQuery } from "./policies.js";
import { getAdminProduct, listAdminProducts } from "./product-content.js";
import { productListQuery } from "./product-policies.js";

const stamp = { id: true, createdAt: true, updatedAt: true };
const named = { id: true, name: true };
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

/** Return a bounded, server-sorted table page for retained resource modules. */
export async function listAdmin(resource, params) {
  if (resource === "products") {
    const filters = parse(productListQuery, {
      q: params?.q ?? "",
      status:
        params?.status === "ACTIVE" || params?.status === "published"
          ? "published"
          : params?.status === "DRAFT" || params?.status === "draft"
            ? "draft"
            : "all",
      categoryId: params?.categoryId || undefined,
    });
    const page = Number(params?.page) > 0 ? Number(params.page) : 1;
    const pageSize = Number(params?.pageSize) > 0 ? Math.min(100, Number(params.pageSize)) : 20;
    const products = await listAdminProducts(filters);
    const rows = products.slice((page - 1) * pageSize, page * pageSize).map((product) => ({
      ...product,
      code: product.slug,
      status: product.published ? "ACTIVE" : "DRAFT",
      images: product.images.map(({ src, alt }) => ({ url: src, alt })),
      sections: [],
    }));
    return { rows, total: products.length, page, pageSize };
  }

  const p = parse(listQuery, params);
  if (resource !== "banners") throw new HttpError(404, "Unknown admin resource");
  const model = prisma.banner;
  if (!model) throw new HttpError(404, "Homepage banners are not available.");
  const where = {
    ...(p.visible === undefined ? {} : { visible: p.visible === "1" }),
    ...search(p.q, ["title"]),
  };
  const sorts = ["position", "title", "createdAt"];
  const sort = p.sort || "position";
  if (!sorts.includes(sort))
    throw new HttpError(422, "Unsupported sort", { sort: [`Choose ${sorts.join(", ")}`] });
  const direction = p.sort ? p.dir : "asc";
  const [total, rows] = await prisma.$transaction([
    model.count({ where }),
    model.findMany({
      where,
      select: bannerSelect,
      orderBy: sort === "id" ? { id: direction } : [{ [sort]: direction }, { id: direction }],
      skip: (p.page - 1) * p.pageSize,
      take: p.pageSize,
    }),
  ]);
  return { rows, total, page: p.page, pageSize: p.pageSize };
}

/** Fetch a single editable record. */
export async function readAdmin(resource, id) {
  if (resource === "products") return getAdminProduct(id);
  const specs = {
    banners: bannerSelect,
  };
  const model = resource === "banners" ? prisma.banner : null;
  if (!model) throw new HttpError(404, "Unknown detail resource");
  const record = await model.findFirst({
    where: { id },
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
