import { json, parse } from "@/lib/api";
import { adminRoute } from "@/lib/admin/http";
import { prisma } from "@/lib/prisma";
import { blogTagSchema } from "@/lib/content.shared";
import { saveTag } from "@/lib/admin/content";

export const GET = adminRoute("blog.view", async () => ({
  rows: await prisma.blogTag.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: true } } },
  }),
}));

export const POST = adminRoute("blog.taxonomy", async (request, _context, user) =>
  saveTag(request, user, undefined, parse(blogTagSchema, await json(request))),
);
