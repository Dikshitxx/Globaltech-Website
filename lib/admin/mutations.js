import { revalidateTag } from "next/cache";
import { HttpError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { cleanRichText } from "@/lib/rich-text";
import { adminData, adminPolicy } from "./policies.js";

const conflict = (message) => new HttpError(409, message);
const unavailable = () => new HttpError(405, "This resource is read-only");
const stale = "This record changed in another session. Reload before saving.";

function validate(resource, input) {
  const result = adminPolicy(resource).validate(input);
  if (!result.valid) throw new HttpError(422, "Please check the highlighted fields.", result.errors);
  return adminData(resource, input);
}

async function saveProduct(tx, id, value) {
  const { images, updatedAt, ...data } = value;
  data.details = cleanRichText(data.details);
  if (!(await tx.category.findUnique({ where: { id: data.categoryId }, select: { id: true } })))
    throw new HttpError(422, "Category no longer exists", { categoryId: ["Select an existing category"] });

  let productId = id;
  if (id) {
    if (!updatedAt) throw conflict(stale);
    const changed = await tx.product.updateMany({
      where: { id, deletedAt: null, updatedAt: new Date(updatedAt) },
      data,
    });
    if (!changed.count) throw conflict(stale);
  } else {
    productId = (await tx.product.create({ data, select: { id: true } })).id;
  }

  await tx.productImage.deleteMany({ where: { productId } });
  if (images.length)
    await tx.productImage.createMany({
      data: images.map((image, position) => ({ ...image, position, productId })),
    });
  return { id: productId };
}

async function saveCategory(tx, id, value) {
  const { code, ...data } = value;
  data.parentId = data.parentId ?? null;
  data.description = data.description || null;
  data.image = data.image || null;
  data.banner = data.banner || null;

  if (data.parentId) {
    if (id && data.parentId === id) throw new HttpError(422, "A category cannot be its own parent", { parentId: ["Choose another parent"] });
    let cursor = data.parentId;
    const seen = new Set();
    while (cursor && !seen.has(cursor)) {
      seen.add(cursor);
      const node = await tx.category.findUnique({ where: { id: cursor }, select: { id: true, parentId: true } });
      if (!node) throw new HttpError(422, "The parent category no longer exists", { parentId: ["Choose an existing category"] });
      if (id && node.parentId === id)
        throw new HttpError(422, "A category cannot be moved under one of its own subcategories", { parentId: ["Choose another parent"] });
      cursor = node.parentId;
    }
  }

  const record = id
    ? await tx.category.update({ where: { id }, data, select: { id: true } })
    : await tx.category.create({ data, select: { id: true } });
  if (code) await tx.category.update({ where: { id: record.id }, data: { code } });
  return { id: record.id };
}

/** Apply a validated write to a retained CMS resource. */
export async function saveAdmin(resource, id, input) {
  if (!["products", "categories", "banners"].includes(resource)) throw unavailable();
  const value = validate(resource, input);
  const record = await prisma.$transaction(async (tx) => {
    if (resource === "products") return saveProduct(tx, id, value);
    if (resource === "categories") return saveCategory(tx, id, value);
    return id
      ? tx.banner.update({ where: { id }, data: value, select: { id: true } })
      : tx.banner.create({ data: value, select: { id: true } });
  });
  revalidateTag("catalog");
  return record;
}

/** Archive products and delete only empty categories or banners. */
export async function removeAdmin(resource, id) {
  if (resource === "products") {
    await prisma.product.update({ where: { id }, data: { deletedAt: new Date(), status: "ARCHIVED" } });
  } else if (resource === "categories") {
    const category = await prisma.category.findUnique({
      where: { id },
      select: { _count: { select: { products: true, children: true } } },
    });
    if (category?._count.children) throw conflict("Move or delete this category's subcategories first.");
    if (category?._count.products) throw conflict("Move this category's products first, or hide the category.");
    await prisma.category.delete({ where: { id } });
  } else if (resource === "banners") {
    await prisma.banner.delete({ where: { id } });
  } else {
    throw unavailable();
  }
  revalidateTag("catalog");
  return { id };
}
