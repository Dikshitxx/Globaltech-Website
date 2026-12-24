import { HttpError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { descendantIds, flattenTree } from "@/lib/tree";
import { adminData, adminPolicy, idSchema } from "./policies.js";
import { audit } from "./rbac.js";

const categorySelect = {
  id: true,
  name: true,
  slug: true,
  code: true,
  description: true,
  image: true,
  banner: true,
  parentId: true,
  parent: { select: { id: true, name: true } },
  visible: true,
  position: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { products: true, children: true } },
};

export async function listAdminCategories() {
  const rows = await prisma.category.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }], select: categorySelect });
  return flattenTree(rows);
}

export async function saveAdminCategory(req, user, idInput, input) {
  const policy = adminPolicy("categories");
  const validation = policy.validate(input);
  if (!validation.valid) throw new HttpError(422, "Please check the highlighted fields.", validation.errors);
  const value = adminData("categories", input);
  const id = idInput === undefined ? null : idSchema.parse(idInput);
  const parentId = value.parentId ?? null;

  try {
    return await prisma.$transaction(async (tx) => {
      const existing = id ? await tx.category.findUnique({ where: { id }, select: { id: true, name: true } }) : null;
      if (id && !existing) throw new HttpError(404, "Category not found.");
      if (parentId) {
        const rows = await tx.category.findMany({ select: { id: true, parentId: true } });
        if (!rows.some((row) => row.id === parentId))
          throw new HttpError(422, "The parent category no longer exists.", { parentId: ["Choose an existing category."] });
        if (id && descendantIds(rows, id).has(parentId))
          throw new HttpError(422, "A category cannot be moved under itself or one of its subcategories.", { parentId: ["Choose another parent category."] });
      }

      const category = existing
        ? await tx.category.update({
            where: { id },
            data: {
              name: value.name,
              slug: value.slug,
              code: value.code || null,
              description: value.description || null,
              image: value.image || null,
              banner: value.banner || null,
              parentId,
              visible: value.visible,
              position: value.position,
            },
            select: { id: true, name: true },
          })
        : await tx.category.create({
            data: {
              name: value.name,
              slug: value.slug,
              code: value.code || null,
              description: value.description || null,
              image: value.image || null,
              banner: value.banner || null,
              parentId,
              visible: value.visible,
              position: value.position,
            },
            select: { id: true, name: true },
          });

      await audit(tx, {
        actor: user,
        req,
        action: existing ? "category.update" : "category.create",
        targetType: "category",
        targetId: category.id,
        summary: `${existing ? "Updated" : "Created"} product category “${category.name}”`,
      });
      return category;
    });
  } catch (error) {
    if (error?.code === "P2002") throw new HttpError(409, "A category with this URL slug already exists.", { slug: ["Choose another URL slug."] });
    throw error;
  }
}

export async function moveAdminCategory(req, user, idInput, direction) {
  const id = idSchema.parse(idInput);
  return prisma.$transaction(async (tx) => {
    const current = await tx.category.findUnique({ where: { id }, select: { id: true, parentId: true } });
    if (!current) throw new HttpError(404, "Category not found.");
    const siblings = await tx.category.findMany({
      where: { parentId: current.parentId },
      orderBy: [{ position: "asc" }, { id: "asc" }],
      select: { id: true },
    });
    const index = siblings.findIndex((row) => row.id === id);
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= siblings.length) return false;
    [siblings[index], siblings[target]] = [siblings[target], siblings[index]];
    for (const [position, row] of siblings.entries())
      await tx.category.update({ where: { id: row.id }, data: { position: position + 1 } });
    await audit(tx, { actor: user, req, action: "category.reorder", targetType: "category", targetId: id, summary: `Moved a product category ${direction}` });
    return true;
  });
}

export async function deleteAdminCategory(req, user, idInput) {
  const id = idSchema.parse(idInput);
  return prisma.$transaction(async (tx) => {
    const category = await tx.category.findUnique({
      where: { id },
      select: { id: true, name: true, _count: { select: { products: true, children: true } } },
    });
    if (!category) throw new HttpError(404, "Category not found.");
    if (category._count.children)
      throw new HttpError(409, "Move or delete this category’s subcategories first.");
    if (category._count.products)
      throw new HttpError(409, "Move this category’s products first, or hide the category.");
    await audit(tx, { actor: user, req, action: "category.delete", targetType: "category", targetId: id, summary: `Deleted product category “${category.name}”` });
    await tx.category.delete({ where: { id } });
    return { id };
  });
}
