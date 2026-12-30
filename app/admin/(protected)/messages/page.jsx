import Link from "next/link";
import { pageGate } from "@/lib/admin/access";
import { moment } from "@/lib/admin/directory";
import { prisma } from "@/lib/prisma";
import { containsInsensitive } from "@/lib/database-query";
import AccessDenied from "@/components/admin/AccessDenied";
import { Badge, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Messages" };
export const dynamic = "force-dynamic";

const PAGE = 30;
const FILTERS = [
  ["all", "All"],
  ["unread", "Unread"],
  ["read", "Read"],
  ["replied", "Replied"],
];

export default async function MessagesAdmin({ searchParams }) {
  const { access, allowed } = await pageGate("messages.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="contact messages" />;
  const sp = await searchParams;
  const filter = FILTERS.some(([k]) => k === sp?.filter) ? sp.filter : "all";
  const sort = sp?.sort === "oldest" ? "oldest" : "newest";
  const q = String(sp?.q || "").trim().slice(0, 100);
  const where = {
    ...(filter === "unread" ? { read: false } : filter === "read" ? { read: true } : filter === "replied" ? { repliedAt: { not: null } } : {}),
    ...(q ? { OR: [
      { name: containsInsensitive(q) },
      { email: containsInsensitive(q) },
      { subject: containsInsensitive(q) },
    ] } : {}),
  };
  const [total, unread] = await Promise.all([
    prisma.contactMessage.count({ where }),
    prisma.contactMessage.count({ where: { read: false } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const page = Math.min(Math.max(1, Number.parseInt(sp?.page, 10) || 1), pages);
  const rows = await prisma.contactMessage.findMany({
    where,
    orderBy: [{ createdAt: sort === "oldest" ? "asc" : "desc" }, { id: sort === "oldest" ? "asc" : "desc" }],
    skip: (page - 1) * PAGE,
    take: PAGE,
    select: { id: true, name: true, email: true, subject: true, source: true, read: true, repliedAt: true, createdAt: true },
  });
  const href = (part) => {
    const p = new URLSearchParams(Object.entries({ filter: filter === "all" ? "" : filter, q, sort, ...part }).filter(([, v]) => v));
    return `/admin/messages${p.size ? `?${p}` : ""}`;
  };
  return (
    <>
      <Heading
        eyebrow="Content / messages"
        title="Messages"
        description={`Contact messages, consultation requests and product demos. ${unread ? `${unread} unread.` : "All caught up."}`}
      />
      <form className="ops-filters" action="/admin/messages">
        <nav className="ops-segment" aria-label="Message filter">
          {FILTERS.map(([k, label]) => (
            <Link key={k} href={href({ filter: k === "all" ? "" : k, page: "" })} aria-current={k === filter ? "page" : undefined}>
              {label}
              {k === "unread" && unread ? ` (${unread})` : ""}
            </Link>
          ))}
        </nav>
        {filter !== "all" && <input type="hidden" name="filter" value={filter} />}
        <label>
          <span className="ops-sr">Search messages</span>
          <input name="q" defaultValue={q} placeholder="Name, email or subject" maxLength={100} />
        </label>
        <label>
          Sort by
          <select name="sort" defaultValue={sort}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
        <button className="ops-btn ops-primary">Search</button>
      </form>
      {rows.length ? (
        <div className="ops-scroll" tabIndex={0} role="region" aria-label="Contact messages">
          <table>
            <thead>
              <tr>
                <th>From</th>
                <th>Subject</th>
                <th>Type</th>
                <th>Status</th>
                <th>Received</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr key={m.id} className={m.read ? undefined : "ops-msg-unread"}>
                  <td data-label="From">
                    <span className="ops-content-title">
                      {m.name}
                      <small>{m.email}</small>
                    </span>
                  </td>
                  <td data-label="Subject">{m.subject}</td>
                  <td data-label="Type">{m.source === "consultation" ? "Consultation" : m.source === "demo" ? "Product demo" : "Contact"}</td>
                  <td data-label="Status">
                    <Badge value={m.repliedAt ? "DELIVERED" : m.read ? "VIEWED" : "PENDING"} label={m.repliedAt ? "Replied" : m.read ? "Read" : "Unread"} />
                  </td>
                  <td data-label="Received">{moment(m.createdAt)}</td>
                  <td>
                    <Link className="ops-btn" href={`/admin/messages/${m.id}`}>
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="ops-empty">{q || filter !== "all" ? "No messages match this filter." : "No messages yet. They appear here when someone uses the Contact Us form."}</p>
      )}
      {pages > 1 && (
        <footer className="ops-pager">
          <span>
            Page {page} / {pages} · {total} messages
          </span>
          <span className="ops-actions">
            {page > 1 && (
              <Link className="ops-btn" href={href({ page: String(page - 1) })}>
                Previous
              </Link>
            )}
            {page < pages && (
              <Link className="ops-btn" href={href({ page: String(page + 1) })}>
                Next
              </Link>
            )}
          </span>
        </footer>
      )}
    </>
  );
}
