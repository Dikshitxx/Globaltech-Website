import { z } from "zod";
import { HttpError, json, parse } from "@/lib/api";
import { adminRoute } from "@/lib/admin/http";
import { audit } from "@/lib/admin/rbac";
import { idSchema } from "@/lib/admin/policies";
import { sendAdminReplyEmail } from "@/lib/contact-email";
import { prisma } from "@/lib/prisma";

const idOf = async (context) => parse(idSchema, Number((await context.params).id));
const replyInput = z.object({
  subject: z.string().trim().min(2).max(150).refine((value) => !/[\r\n]/.test(value), "Enter a valid subject."),
  message: z.string().trim().min(2).max(10000),
}).strict();

export const POST = adminRoute("messages.reply", async (request, context, user) => {
  const id = await idOf(context);
  const input = parse(replyInput, await json(request));
  const recipient = await prisma.contactMessage.findUnique({ where: { id }, select: { email: true } });
  if (!recipient) throw new HttpError(404, "This message was not found.");

  const delivery = await sendAdminReplyEmail(recipient.email, input.subject, input.message, user.email);
  if (delivery !== "sent") {
    console.error("Admin message reply delivery failed.", { messageId: id });
    throw new HttpError(503, delivery === "failed" ? "The reply could not be delivered. Try again later." : "Email delivery is not configured.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.contactMessage.update({
      where: { id },
      data: { reply: input.message, repliedAt: new Date(), repliedById: user.id, read: true, readAt: new Date() },
    });
    await audit(tx, {
      actor: user,
      action: "message.reply",
      targetType: "contact-message",
      targetId: id,
      summary: "Replied to a contact enquiry.",
      req: request,
    });
  });

  return { sent: true };
});
