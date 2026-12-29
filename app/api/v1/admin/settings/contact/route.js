import { adminRoute } from "@/lib/admin/http";
import { audit } from "@/lib/admin/rbac";
import { json, parse } from "@/lib/api";
import { contactSettingsSchema } from "@/lib/site-settings.shared";
import { readContactSettings } from "@/lib/site-settings";
import { prisma } from "@/lib/prisma";

export const GET = adminRoute("settings.contact", async () => ({ settings: await readContactSettings() }));

export const PUT = adminRoute("settings.contact", async (request, _context, user) => {
  const input = parse(contactSettingsSchema, await json(request));
  const settings = await prisma.$transaction(async (tx) => {
    const saved = await tx.siteSettings.upsert({ where: { id: 1 }, update: input, create: { id: 1, ...input } });
    await audit(tx, {
      actor: user,
      req: request,
      action: "settings.contact.update",
      targetType: "siteSettings",
      targetId: saved.id,
      summary: "Updated public contact settings",
    });
    return saved;
  });
  return { settings };
});
