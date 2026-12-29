import { adminRoute } from "@/lib/admin/http";
import { audit } from "@/lib/admin/rbac";
import { HttpError, json, parse } from "@/lib/api";
import { decryptSmtpPassword, encryptSmtpPassword, readSmtpSettings, validSmtpConfig } from "@/lib/site-settings";
import { smtpSettingsSchema } from "@/lib/site-settings.shared";
import { prisma } from "@/lib/prisma";

export const GET = adminRoute("settings.smtp", async () => ({ settings: await readSmtpSettings() }));

export const PUT = adminRoute("settings.smtp", async (request, _context, user) => {
  const input = parse(smtpSettingsSchema, await json(request));
  const current = await prisma.smtpSettings.findUnique({ where: { id: 1 } });
  if (input.useEnvironment) {
    await prisma.$transaction(async (tx) => {
      await tx.smtpSettings.upsert({
        where: { id: 1 },
        update: { enabled: false, host: "", port: 587, secure: false, username: "", passwordEncrypted: null, fromAddress: "" },
        create: { id: 1, enabled: false },
      });
      await audit(tx, { actor: user, req: request, action: "settings.smtp.update", targetType: "smtpSettings", targetId: 1, summary: "Set SMTP configuration to environment fallback" });
    });
    return { settings: await readSmtpSettings() };
  }

  let passwordEncrypted = current?.passwordEncrypted ?? null;
  if (input.password) {
    try {
      passwordEncrypted = encryptSmtpPassword(input.password);
    } catch {
      throw new HttpError(503, "Set RECAPTCHA_ENCRYPTION_KEY on the server before saving an SMTP password.");
    }
  }
  let password = "";
  if (input.password) password = input.password;
  else if (passwordEncrypted) {
    try {
      password = decryptSmtpPassword(passwordEncrypted);
    } catch {
      throw new HttpError(422, "Re-enter the SMTP password because the saved password cannot be decrypted.", { password: ["Enter the SMTP password again."] });
    }
  }
  const config = { host: input.host, port: input.port, secure: input.secure, username: input.username, password, fromAddress: input.fromAddress };
  if (!validSmtpConfig(config)) {
    if (!password) throw new HttpError(422, "Enter an SMTP password.", { password: ["Enter an SMTP password."] });
    throw new HttpError(422, "Review the SMTP host, port, TLS and sender address.");
  }
  if (!passwordEncrypted) throw new HttpError(422, "Enter an SMTP password.", { password: ["Enter an SMTP password."] });

  await prisma.$transaction(async (tx) => {
    await tx.smtpSettings.upsert({
      where: { id: 1 },
      update: { enabled: true, host: input.host, port: input.port, secure: input.secure, username: input.username, passwordEncrypted, fromAddress: input.fromAddress },
      create: { id: 1, enabled: true, host: input.host, port: input.port, secure: input.secure, username: input.username, passwordEncrypted, fromAddress: input.fromAddress },
    });
    await audit(tx, { actor: user, req: request, action: "settings.smtp.update", targetType: "smtpSettings", targetId: 1, summary: "Updated database SMTP configuration" });
  });
  return { settings: await readSmtpSettings() };
});
