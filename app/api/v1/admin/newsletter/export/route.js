import { adminRoute, attachment } from "@/lib/admin/http";
import { exportAdminNewsletterSubscribers } from "@/lib/admin/newsletter-content";
import { normalizeNewsletterFilters } from "@/lib/admin/newsletter-query";
import { newsletterCsv } from "@/lib/admin/newsletter-csv";

export const GET = adminRoute("newsletters.view", async (request) => {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const filters = normalizeNewsletterFilters(params);
  const rows = await exportAdminNewsletterSubscribers(filters);
  return attachment(Buffer.from(newsletterCsv(rows), "utf8"), "text/csv; charset=utf-8", `newsletter-subscribers-${new Date().toISOString().slice(0, 10)}.csv`);
});
