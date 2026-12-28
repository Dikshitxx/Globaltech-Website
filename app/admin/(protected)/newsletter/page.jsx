import Link from "next/link";
import { pageGate } from "@/lib/admin/access";
import AccessDenied from "@/components/admin/AccessDenied";
import { Badge, Heading } from "@/components/admin/Panel";
import { listAdminNewsletterSubscribers } from "@/lib/admin/newsletter-content";
import { normalizeNewsletterFilters, NEWSLETTER_FILTERS } from "@/lib/admin/newsletter-query";

export const metadata = { title: "Newsletter Management" };
export const dynamic = "force-dynamic";

function displayDate(value) {
  return value ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kathmandu" }).format(new Date(value)) : "—";
}

function hrefFor(filters, changes = {}) {
  const next = { ...filters, ...changes };
  const params = new URLSearchParams();
  if (next.status !== "all") params.set("status", next.status);
  if (next.q) params.set("q", next.q);
  if (next.sort !== "newest") params.set("sort", next.sort);
  if (next.page > 1) params.set("page", String(next.page));
  return `/admin/newsletter${params.size ? `?${params}` : ""}`;
}

export default async function NewsletterManagement({ searchParams }) {
  const { access, allowed } = await pageGate("newsletters.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="newsletter subscribers" />;
  const filters = normalizeNewsletterFilters(await searchParams);
  const result = await listAdminNewsletterSubscribers(filters);
  const exportParams = new URLSearchParams();
  if (filters.status !== "all") exportParams.set("status", filters.status);
  if (filters.q) exportParams.set("q", filters.q);
  if (filters.sort !== "newest") exportParams.set("sort", filters.sort);
  const exportHref = `/api/v1/admin/newsletter/export${exportParams.size ? `?${exportParams}` : ""}`;

  return (
    <>
      <Heading eyebrow="Communication / newsletter" title="Newsletter Management" description="Review newsletter subscription status and export subscriber records. No marketing campaigns are sent from this page." />
      <section aria-label="Subscriber statistics" className="ops-newsletter-stats">
        {[["Total subscribers", result.counts.total], ["Confirmed / active", result.counts.confirmed], ["Pending confirmation", result.counts.pending], ["Unsubscribed", result.counts.unsubscribed]].map(([label, count]) => <article className="ops-newsletter-stat" key={label}><span>{label}</span><strong>{count}</strong></article>)}
      </section>
      <nav aria-label="Newsletter subscription status" className="ops-segment ops-newsletter-tabs">
        {NEWSLETTER_FILTERS.map(([value, label]) => <Link aria-current={filters.status === value ? "page" : undefined} href={hrefFor(filters, { status: value, page: 1 })} key={value}>{label}{value === "all" ? ` (${result.counts.total})` : value === "confirmed" ? ` (${result.counts.confirmed})` : value === "pending" ? ` (${result.counts.pending})` : ` (${result.counts.unsubscribed})`}</Link>)}
      </nav>
      <form action="/admin/newsletter" className="ops-filters" method="get">
        {filters.status !== "all" && <input name="status" type="hidden" value={filters.status} />}
        <label>Search by email<input autoComplete="off" maxLength={254} name="q" placeholder="subscriber@example.com" type="search" defaultValue={filters.q} /></label>
        <label>Sort by<select defaultValue={filters.sort} name="sort"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="email">Email A to Z</option></select></label>
        <button className="ops-btn ops-primary" type="submit">Search</button>
        {(filters.q || filters.status !== "all" || filters.sort !== "newest") && <Link className="ops-link" href="/admin/newsletter">Clear</Link>}
        <a className="ops-btn" href={exportHref}>Export CSV</a>
      </form>
      {result.rows.length ? <div aria-label="Newsletter subscribers" className="ops-scroll" role="region" tabIndex={0}>
        <table>
          <thead><tr><th>Email</th><th>Status</th><th>Subscribed</th><th>Confirmed</th><th>Unsubscribed</th><th>Details</th></tr></thead>
          <tbody>{result.rows.map((subscriber) => <tr key={subscriber.id}>
            <td data-label="Email"><span className="ops-content-title">{subscriber.email}<small>Subscriber #{subscriber.id}</small></span></td>
            <td data-label="Status"><Badge value={subscriber.status.toUpperCase()} label={subscriber.status === "confirmed" ? "Confirmed / active" : subscriber.status === "pending" ? "Pending confirmation" : "Unsubscribed"} /></td>
            <td data-label="Subscribed">{displayDate(subscriber.createdAt)}</td>
            <td data-label="Confirmed">{displayDate(subscriber.confirmedAt)}</td>
            <td data-label="Unsubscribed">{displayDate(subscriber.unsubscribedAt)}</td>
            <td data-label="Details"><Link className="ops-btn" href={`/admin/newsletter/${subscriber.id}`}>View details</Link></td>
          </tr>)}</tbody>
        </table>
      </div> : <p className="ops-empty">{filters.q || filters.status !== "all" ? "No subscribers match these filters." : "No newsletter subscribers yet."}</p>}
      <footer className="ops-pager">
        <span>{result.filteredTotal} matching subscribers · Page {result.page} of {result.totalPages}</span>
        <span className="ops-actions">
          {result.page > 1 && <Link className="ops-btn" href={hrefFor(filters, { page: result.page - 1 })}>Previous</Link>}
          {result.page < result.totalPages && <Link className="ops-btn" href={hrefFor(filters, { page: result.page + 1 })}>Next</Link>}
        </span>
      </footer>
    </>
  );
}
