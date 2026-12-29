import { adminRoute } from "@/lib/admin/http";
import { audit } from "@/lib/admin/rbac";
import { json, parse } from "@/lib/api";
import { homeLayoutSchema } from "@/lib/content.shared";
import { readLayout } from "@/lib/home-layout";
import { prisma } from "@/lib/prisma";

export const GET = adminRoute("sections.view", async () => ({ items: await readLayout(prisma) }));

export const PUT = adminRoute("sections.edit", async (request, _context, user) => {
  const { items } = parse(homeLayoutSchema, await json(request));
  const saved = await prisma.$transaction(async (tx) => {
    for (const [index, item] of items.entries()) {
      await tx.homeSection.upsert({
        where: { key: item.key },
        update: { visible: item.visible, position: (index + 1) * 10 },
        create: { key: item.key, visible: item.visible, position: (index + 1) * 10 },
      });
    }
    await audit(tx, {
      actor: user,
      req: request,
      action: "home.sections.update",
      targetType: "homeSections",
      summary: "Updated homepage section order and visibility",
    });
    return readLayout(tx);
  });
  return { items: saved };
});
