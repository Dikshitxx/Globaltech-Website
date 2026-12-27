import { z } from "zod";
import { HttpError, json, parse } from "@/lib/api";
import { adminRoute } from "@/lib/admin/http";
import { audit } from "@/lib/admin/rbac";
import { idSchema } from "@/lib/admin/policies";
import { prisma } from "@/lib/prisma";

const idOf = async (context) => parse(idSchema, Number((await context.params).id));
const readInput = z.object({ read: z.boolean() }).strict();

export const PATCH = adminRoute("messages.view", async (request, context, user) => {
  const id = await idOf(context);
  const { read } = parse(readInput, await json(request));
  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.contactMessage.updateMany({
      where: { id },
      data: { read, readAt: read ? new Date() : null },
    });
    if (!updated.count) throw new HttpError(404, "This message was not found.");
    await audit(tx, {
      actor: user,
      action: read ? "message.read" : "message.unread",
      targetType: "contact-message",
      targetId: id,
      summary: read ? "Marked a contact enquiry as read." : "Marked a contact enquiry as unread.",
      req: request,
    });
    return tx.contactMessage.findUnique({ where: { id }, select: { id: true, read: true, readAt: true } });
  });
  return result;
});

export const DELETE = adminRoute("messages.delete", async (request, context, user) => {
  const id = await idOf(context);
  return prisma.$transaction(async (tx) => {
    const existing = await tx.contactMessage.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new HttpError(404, "This message was not found.");
    await tx.contactMessage.delete({ where: { id } });
    await audit(tx, {
      actor: user,
      action: "message.delete",
      targetType: "contact-message",
      targetId: id,
      summary: "Deleted a contact enquiry.",
      req: request,
    });
    return { deleted: true };
  });
});
