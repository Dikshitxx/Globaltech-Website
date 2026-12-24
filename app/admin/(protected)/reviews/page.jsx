import Link from "next/link";
import { pageGate } from "@/lib/admin/access";
import { moment } from "@/lib/admin/directory";
import { can } from "@/lib/admin/permissions";
import { prisma } from "@/lib/prisma";
import { REVIEW_STATUS_LABEL } from "@/lib/reviews.shared";
import AccessDenied from "@/components/admin/AccessDenied";
import { Badge, Heading } from "@/components/admin/Panel";
import { ReviewActions } from "@/components/admin/ReviewAdmin";
import Stars from "@/components/store/Stars";

export const metadata = { title: "Reviews" };
export const dynamic = "force-dynamic";

const PAGE = 25;
const FILTERS = [
  ["PENDING", "Pending"],
  ["APPROVED", "Approved"],
  ["REJECTED", "Rejected"],
  ["all", "All"],
];
const TONE = { PENDING: "PENDING", APPROVED: "DELIVERED", REJECTED: "CANCELLED" };

export default async function ReviewsAdmin({ searchParams }) {
  const { access, allowed } = await pageGate("reviews.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="product reviews" />;
  const sp = await searchParams;
  const filter = FILTERS.some(([k]) => k === sp?.status) ? sp.status : "PENDING";
  const rating = [1, 2, 3, 4, 5].includes(Number(sp?.rating)) ? Number(sp.rating) : null;
  const q = String(sp?.q || "").trim().slice(0, 100);
  const where = {
    ...(filter === "all" ? {} : { status: filter }),
    ...(rating ? { rating } : {}),
    ...(q
      ? {
          OR: [
            { product: { name: { contains: q } } },
            { user: { email: { contains: q } } },
            { user: { firstName: { contains: q } } },
            { user: { lastName: { contains: q } } },
            { title: { contains: q } },
          ],
        }
      : {}),
  };
  const [total, counts] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = Object.fromEntries(counts.map((c) => [c.status, c._count._all]));
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const page = Math.min(Math.max(1, Number.parseInt(sp?.page, 10) || 1), pages);
  const rows = await prisma.review.findMany({
    where,
    orderBy: filter === "PENDING" ? [{ createdAt: "asc" }] : [{ createdAt: "desc" }],
    skip: (page - 1) * PAGE,
    take: PAGE,
    select: {
      id: true, rating: true, title: true, body: true, status: true, orderId: true, images: true, createdAt: true,
      product: { select: { name: true, slug: true } },
      user: { select: { firstName: true, lastName: true, email: true } },
    },
  });
  const perms = { moderate: can(access, "reviews.moderate"), delete: can(access, "reviews.delete") };
  const href = (part) => {
    const p = new URLSearchParams(
      Object.entries({ status: filter === "PENDING" ? "" : filter, rating: rating ? String(rating) : "", q, ...part }).filter(([, v]) => v),
    );
    return `/admin/reviews${p.size ? `?${p}` : ""}`;
  };
  return (
    <>
      <Heading
        eyebrow="Content / reviews"
        title="Reviews"
        description={`Customer reviews of products. Only approved reviews appear on product pages; pending and rejected ones are never shown to shoppers. ${count.PENDING ? `${count.PENDING} waiting for approval.` : "Nothing waiting."}`}
      />
      <form className="ops-filters" action="/admin/reviews">
        <nav className="ops-segment" aria-label="Review status">
          {FILTERS.map(([k, label]) => (
            <Link key={k} href={href({ status: k === "PENDING" ? "" : k, page: "" })} aria-current={k === filter ? "page" : undefined}>
              {label}
              {k !== "all" && count[k] ? ` (${count[k]})` : ""}
            </Link>
          ))}
        </nav>
        {filter !== "PENDING" && <input type="hidden" name="status" value={filter} />}
        <label>
          <span className="ops-sr">Rating</span>
          <select name="rating" defaultValue={rating ? String(rating) : ""}>
            <option value="">Any rating</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} star{n > 1 ? "s" : ""}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="ops-sr">Search reviews</span>
          <input name="q" defaultValue={q} placeholder="Product, customer or headline" maxLength={100} />
        </label>
        <button className="ops-btn ops-primary">Search</button>
      </form>
      {rows.length ? (
        <div className="ops-scroll" tabIndex={0} role="region" aria-label="Product reviews">
          <table>
            <thead>
              <tr>
                <th>Review</th>
                <th>Product</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Written</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const label = `${r.rating}★ review of “${r.product.name}”`;
                return (
                  <tr key={r.id}>
                    <td data-label="Review">
                      <Link className="ops-review-cell" href={`/admin/reviews/${r.id}`}>
                        <Stars value={r.rating} size={13} />
                        <strong>{r.title || "(no headline)"}</strong>
                        <small>
                          {r.body.length > 110 ? `${r.body.slice(0, 110)}…` : r.body}
                          {Array.isArray(r.images) && r.images.length ? ` · ${r.images.length} photo${r.images.length > 1 ? "s" : ""}` : ""}
                        </small>
                      </Link>
                    </td>
                    <td data-label="Product">
                      <Link href={`/products/${r.product.slug}`} target="_blank">
                        {r.product.name}
                      </Link>
                    </td>
                    <td data-label="Customer">
                      <span className="ops-content-title">
                        {r.user.firstName} {r.user.lastName}
                        <small>{r.orderId ? "Verified purchase" : "No delivered order"}</small>
                      </span>
                    </td>
                    <td data-label="Status">
                      <Badge value={TONE[r.status]} label={REVIEW_STATUS_LABEL[r.status]} />
                    </td>
                    <td data-label="Written">{moment(r.createdAt)}</td>
                    <td>
                      <ReviewActions id={r.id} status={r.status} can={perms} label={label} compact />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="ops-empty">
          {q || rating || filter !== "PENDING" ? "No reviews match this filter." : "No reviews are waiting for approval."}
        </p>
      )}
      {pages > 1 && (
        <footer className="ops-pager">
          <span>
            Page {page} / {pages} · {total} reviews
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
