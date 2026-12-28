import { adminRoute } from "@/lib/admin/http";
import { listAdminNewsletterSubscribers } from "@/lib/admin/newsletter-content";
import { normalizeNewsletterFilters } from "@/lib/admin/newsletter-query";

export const GET = adminRoute("newsletters.view", async (request) => {
  const filters = normalizeNewsletterFilters(Object.fromEntries(new URL(request.url).searchParams));
  return listAdminNewsletterSubscribers(filters);
});
