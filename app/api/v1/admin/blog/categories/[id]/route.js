import { json, parse } from "@/lib/api";
import { adminRoute } from "@/lib/admin/http";
import { idSchema } from "@/lib/admin/policies";
import { blogCategorySchema } from "@/lib/content.shared";
import { deleteCategory, saveCategory } from "@/lib/admin/content";

const idOf = async (context) => parse(idSchema, Number((await context.params).id));

export const PUT = adminRoute("blog.taxonomy", async (request, context, user) => {
  return saveCategory(request, user, await idOf(context), parse(blogCategorySchema, await json(request)));
});

export const DELETE = adminRoute("blog.taxonomy", async (request, context, user) => {
  return deleteCategory(request, user, await idOf(context));
});
