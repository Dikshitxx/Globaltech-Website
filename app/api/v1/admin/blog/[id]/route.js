import { HttpError, json, parse } from "@/lib/api";
import { adminRoute } from "@/lib/admin/http";
import { requirePermission } from "@/lib/admin/rbac";
import { idSchema } from "@/lib/admin/policies";
import { prisma } from "@/lib/prisma";
import { blogPostSchema } from "@/lib/content.shared";
import { deletePost, savePost, setPostPublished } from "@/lib/admin/content";

const idOf = async (context) => parse(idSchema, Number((await context.params).id));
export const GET = adminRoute("blog.view", async (_request, context) => {
  const post = await prisma.blogPost.findUnique({
    where: { id: await idOf(context) },
    include: { tags: { orderBy: { name: "asc" } }, category: true },
  });
  if (!post) throw new HttpError(404, "Post not found.");
  return post;
});

export const PUT = adminRoute("blog.edit", async (request, context, user) => {
  const id = await idOf(context);
  const input = parse(blogPostSchema, await json(request));
  const existing = await prisma.blogPost.findUnique({ where: { id }, select: { published: true, publishedAt: true } });
  const requestedPublishTime = input.publishedAt ? new Date(input.publishedAt).getTime() : null;
  const storedPublishTime = existing?.publishedAt?.getTime() ?? null;
  const samePublishMinute =
    requestedPublishTime === null && storedPublishTime === null
      ? true
      : requestedPublishTime !== null && storedPublishTime !== null &&
        Math.floor(requestedPublishTime / 60_000) === Math.floor(storedPublishTime / 60_000);
  if (
    existing &&
    (existing.published !== input.published || !samePublishMinute)
  ) {
    await requirePermission(user, "blog.publish");
  }
  if (existing?.published && samePublishMinute && input.publishedAt && existing.publishedAt) {
    input.publishedAt = existing.publishedAt.toISOString();
  }
  return savePost(request, user, id, input);
});

export const PATCH = adminRoute("blog.publish", async (request, context, user) => {
  const input = await json(request);
  if (typeof input?.published !== "boolean") throw new HttpError(422, "Choose whether the post should be published.");
  return setPostPublished(request, user, await idOf(context), input.published);
});

export const DELETE = adminRoute("blog.delete", async (request, context, user) => {
  return deletePost(request, user, await idOf(context));
});
