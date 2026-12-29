import { adminRoute } from "@/lib/admin/http";
import { requirePermission } from "@/lib/admin/rbac";
import { saveFaq } from "@/lib/admin/content";
import { json, parse } from "@/lib/api";
import { faqSchema } from "@/lib/content.shared";
import { prisma } from "@/lib/prisma";

export const GET = adminRoute("faqs.view", async () => ({
  rows: await prisma.faq.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] }),
}));

export const POST = adminRoute("faqs.create", async (request, _context, user) => {
  const input = parse(faqSchema, await json(request));
  if (input.published) await requirePermission(user, "faqs.publish");
  const faq = await saveFaq(request, user, undefined, input);
  return faq;
});
