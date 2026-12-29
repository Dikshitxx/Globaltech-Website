import { adminRoute } from "@/lib/admin/http";
import { requirePermission } from "@/lib/admin/rbac";
import { savePage } from "@/lib/admin/content";
import { ensureSystemPages } from "@/lib/content";
import { json, parse } from "@/lib/api";
import { pageSchema } from "@/lib/content.shared";
import { prisma } from "@/lib/prisma";

export const GET = adminRoute("pages.view", async () => {
  await ensureSystemPages();
  return {
    rows: await prisma.contentPage.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] }),
  };
});

export const POST = adminRoute("pages.create", async (request, _context, user) => {
  const input = parse(pageSchema, await json(request));
  if (input.published) await requirePermission(user, "pages.publish");
  const page = await savePage(request, user, undefined, input);
  return page;
});
