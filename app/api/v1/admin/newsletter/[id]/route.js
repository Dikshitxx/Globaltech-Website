import { adminRoute } from "@/lib/admin/http";
import { HttpError } from "@/lib/api";
import { getAdminNewsletterSubscriber, newsletterStatus } from "@/lib/admin/newsletter-content";

export const GET = adminRoute("newsletters.view", async (_request, context) => {
  const rawId = (await context.params).id;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) throw new HttpError(404, "Newsletter subscriber not found.");
  const subscriber = await getAdminNewsletterSubscriber(id);
  if (!subscriber) throw new HttpError(404, "Newsletter subscriber not found.");
  return { ...subscriber, status: newsletterStatus(subscriber) };
});
