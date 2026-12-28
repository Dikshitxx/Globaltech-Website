import { notFound } from "next/navigation";
import Link from "next/link";
import { pageGate } from "@/lib/admin/access";
import { getAdminNewsletterSubscriber, newsletterStatus } from "@/lib/admin/newsletter-content";
import AccessDenied from "@/components/admin/AccessDenied";
import { Badge, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Newsletter subscriber" };
export const dynamic = "force-dynamic";

function displayDate(value) {
  return value ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kathmandu" }).format(new Date(value)) : "Not recorded";
}

export default async function NewsletterSubscriberDetails({ params }) {
  const { access, allowed } = await pageGate("newsletters.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="newsletter subscribers" />;
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();
  const subscriber = await getAdminNewsletterSubscriber(id);
  if (!subscriber) notFound();
  const status = newsletterStatus(subscriber);
  return (
    <>
      <p><Link className="ops-back" href="/admin/newsletter">Back to newsletter subscribers</Link></p>
      <Heading eyebrow="Communication / newsletter" title="Subscriber details" description={`Subscriber record #${subscriber.id}. Subscription status is managed by the subscriber through confirmation and unsubscribe links.`} />
      <section aria-label="Subscriber details" className="ops-detail-grid">
        <div><span>Email address</span><strong><a href={`mailto:${subscriber.email}`}>{subscriber.email}</a></strong></div>
        <div><span>Status</span><strong><Badge value={status.toUpperCase()} label={status === "confirmed" ? "Confirmed / active" : status === "pending" ? "Pending confirmation" : "Unsubscribed"} /></strong></div>
        <div><span>Subscription created</span><strong>{displayDate(subscriber.createdAt)}</strong></div>
        <div><span>Confirmation email sent</span><strong>{displayDate(subscriber.confirmationSentAt)}</strong></div>
        <div><span>Confirmation link expires</span><strong>{displayDate(subscriber.confirmationExpiresAt)}</strong></div>
        <div><span>Confirmed</span><strong>{displayDate(subscriber.confirmedAt)}</strong></div>
        <div><span>Unsubscribed</span><strong>{displayDate(subscriber.unsubscribedAt)}</strong></div>
        <div><span>Last record update</span><strong>{displayDate(subscriber.updatedAt)}</strong></div>
      </section>
    </>
  );
}
