import { json, parse } from "@/lib/api";
import { adminRoute } from "@/lib/admin/http";
import { requirePermission } from "@/lib/admin/rbac";
import { prisma } from "@/lib/prisma";
import { blogPostSchema } from "@/lib/content.shared";
import { savePost } from "@/lib/admin/content";

export const GET = adminRoute("blog.view", async (request) => {
  const params = new URL(request.url).searchParams;
  const q = params.get("q")?.trim().slice(0, 100) ?? "";
  const status = params.get("status");
  const rows = await prisma.blogPost.findMany({
    where: {
      ...(status === "published" ? { published: true } : status === "draft" ? { published: false } : {}),
      ...(q ? { title: { contains: q } } : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: { category: { select: { name: true } }, author: { select: { firstName: true, lastName: true } } },
  });
  return { rows };
});

export const POST = adminRoute("blog.create", async (request, _context, user) => {
  const input = parse(blogPostSchema, await json(request));
  if (input.published) await requirePermission(user, "blog.publish");
  const post = await savePost(request, user, undefined, input);
  return post;
});
