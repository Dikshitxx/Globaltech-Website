import { json, parse } from "@/lib/api";
import { adminRoute } from "@/lib/admin/http";
import { prisma } from "@/lib/prisma";
import { blogCategorySchema } from "@/lib/content.shared";
import { saveCategory } from "@/lib/admin/content";

export const GET = adminRoute("blog.view", async () => ({
  rows: await prisma.blogCategory.findMany({
    orderBy: [{ position: "asc" }, { name: "asc" }],
    include: { _count: { select: { posts: true } } },
  }),
}));

export const POST = adminRoute("blog.taxonomy", async (request, _context, user) => {
  return saveCategory(request, user, undefined, parse(blogCategorySchema, await json(request)));
});
