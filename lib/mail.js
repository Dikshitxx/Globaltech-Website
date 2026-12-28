/** Non-secret mail defaults shown in the admin settings UI. */
export function envMailConfig() {
  return {
    host: process.env.SMTP_HOST?.trim() || "not configured",
    port: process.env.SMTP_PORT?.trim() || "587",
    fromEmail: process.env.MAIL_FROM?.trim() || "not configured",
  };
}
