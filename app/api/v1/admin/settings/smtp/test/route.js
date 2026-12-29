import { adminRoute } from "@/lib/admin/http";
import { HttpError, json, parse } from "@/lib/api";
import { sendSmtpTestEmail } from "@/lib/contact-email";
import { enforceRateLimit, rateLimitKey } from "@/lib/rateLimit";
import { smtpTestSchema } from "@/lib/site-settings.shared";

export const POST = adminRoute("settings.smtp", async (request, _context, user) => {
  const { to } = parse(smtpTestSchema, await json(request));
  await enforceRateLimit(rateLimitKey(`admin-smtp-test:${user.id}`), 5, 15 * 60 * 1000);
  const result = await sendSmtpTestEmail(to);
  if (result === "not-configured") throw new HttpError(409, "SMTP is not configured.");
  if (result === "invalid-config") throw new HttpError(422, "SMTP settings are invalid. Review the configuration and try again.");
  if (result === "failed") throw new HttpError(502, "The test email could not be delivered. Check the SMTP host, port, TLS and login details.");
  return { sent: true };
});
