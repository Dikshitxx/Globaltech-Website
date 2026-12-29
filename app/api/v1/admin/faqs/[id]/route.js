import { adminRoute } from "@/lib/admin/http";
import { requirePermission } from "@/lib/admin/rbac";
import { deleteFaq, moveFaq, saveFaq, setFaqPublished } from "@/lib/admin/content";
import { HttpError, json, parse } from "@/lib/api";
import { faqSchema } from "@/lib/content.shared";
import { idSchema } from "@/lib/admin/policies";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const paramsOf = async (context) => parse(z.object({ id: idSchema }), await context.params);
const patchSchema = z.union([
  z.object({ published: z.boolean() }).strict(),
  z.object({ move: z.enum(["up", "down"]) }).strict(),
]);

export const GET = adminRoute("faqs.view", async (_request, context) => {
  const { id } = await paramsOf(context);
  const faq = await prisma.faq.findUnique({ where: { id } });
  if (!faq) throw new HttpError(404, "FAQ not found.");
  return faq;
});

export const PUT = adminRoute("faqs.edit", async (request, context, user) => {
  const { id } = await paramsOf(context);
  const input = parse(faqSchema, await json(request));
  const existing = await prisma.faq.findUnique({ where: { id }, select: { published: true } });
  if (!existing) throw new HttpError(404, "FAQ not found.");
  if (input.published !== existing.published) await requirePermission(user, "faqs.publish");
  const saved = await saveFaq(request, user, id, input);
  return saved;
});

export const PATCH = adminRoute("faqs.view", async (request, context, user) => {
  const { id } = await paramsOf(context);
  const input = parse(patchSchema, await json(request));
  if ("published" in input) {
    await requirePermission(user, "faqs.publish");
    const saved = await setFaqPublished(request, user, id, input.published);
    return saved;
  }
  await requirePermission(user, "faqs.edit");
  const moved = await moveFaq(request, user, id, input.move);
  return { moved };
});

export const DELETE = adminRoute("faqs.delete", async (request, context, user) => {
  const { id } = await paramsOf(context);
  const deleted = await deleteFaq(request, user, id);
  return { id: deleted.id };
});
