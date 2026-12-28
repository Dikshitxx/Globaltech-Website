import "server-only";

import type { PrismaClient } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { sendInquiryEmails } from "@/lib/contact-email";

const db = prisma as unknown as PrismaClient;

export type PublicInquiry = {
  submissionToken: string;
  source: "contact" | "consultation" | "demo";
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  productId?: number | null;
  serviceId?: number | null;
  additionalNotificationEmail?: string | null;
};

export async function savePublicInquiry(input: PublicInquiry) {
  const { additionalNotificationEmail, ...data } = input;
  let inquiry;
  try {
    inquiry = await db.contactMessage.create({
      data: {
        ...data,
        productId: data.productId ?? null,
        serviceId: data.serviceId ?? null,
      },
      include: {
        product: { select: { name: true } },
        service: { select: { title: true } },
      },
    });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      const existing = await db.contactMessage.findUnique({
        where: { submissionToken: input.submissionToken },
        select: { id: true },
      });
      if (existing) return { id: existing.id, duplicate: true };
    }
    throw error;
  }

  try {
    await sendInquiryEmails({
      id: inquiry.id,
      source: input.source,
      name: inquiry.name,
      email: inquiry.email,
      phone: inquiry.phone,
      subject: inquiry.subject,
      message: inquiry.message,
      productName: inquiry.product?.name,
      serviceName: inquiry.service?.title,
      additionalNotificationEmail,
    });
  } catch {
    console.error("Contact email notification failed after inquiry persistence.", { messageId: inquiry.id });
  }

  return { id: inquiry.id, duplicate: false };
}
