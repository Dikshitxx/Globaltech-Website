import { adminRoute } from "@/lib/admin/http";
import { requirePermission } from "@/lib/admin/rbac";
import { deletePage, movePage, savePage, setPagePublished } from "@/lib/admin/content";
import { HttpError, json, parse } from "@/lib/api";
import { idSchema } from "@/lib/admin/policies";
import { pageSchema, systemPageSchema } from "@/lib/content.shared";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const paramsOf = async (context) => parse(z.object({ id: idSchema }), await context.params);
const patchSchema = z.union([
  z.object({ published: z.boolean() }).strict(),
  z.object({ move: z.enum(["up", "down"]) }).strict(),
]);

export const GET = adminRoute("pages.view", async (_request, context) => {
  const { id } = await paramsOf(context);
  const page = await prisma.contentPage.findUnique({ where: { id } });
  if (!page) throw new HttpError(404, "Page not found.");
  return page;
});

export const PUT = adminRoute("pages.edit", async (request, context, user) => {
  const { id } = await paramsOf(context);
  const existing = await prisma.contentPage.findUnique({ where: { id } });
  if (!existing) throw new HttpError(404, "Page not found.");
  const schema = existing.kind === "CUSTOM" ? pageSchema : systemPageSchema;
  const input = parse(schema, await json(request));
  if (input.published !== existing.published) await requirePermission(user, "pages.publish");
  const page = await savePage(request, user, id, input);
  return page;
});

export const PATCH = adminRoute("pages.view", async (request, context, user) => {
  const { id } = await paramsOf(context);
  const input = parse(patchSchema, await json(request));
  if ("published" in input) {
    await requirePermission(user, "pages.publish");
    const page = await setPagePublished(request, user, id, input.published);
    return page;
  }
  await requirePermission(user, "pages.edit");
  const moved = await movePage(request, user, id, input.move);
  return { moved };
});

export const DELETE = adminRoute("pages.delete", async (request, context, user) => {
  const { id } = await paramsOf(context);
  const page = await deletePage(request, user, id);
  return { id: page.id };
});
