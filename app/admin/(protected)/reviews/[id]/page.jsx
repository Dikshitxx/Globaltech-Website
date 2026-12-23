import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { moment } from "@/lib/admin/directory";
import { can } from "@/lib/admin/permissions";
import { prisma } from "@/lib/prisma";
import { REVIEW_STATUS_LABEL } from "@/lib/reviews.shared";
import AccessDenied from "@/components/admin/AccessDenied";
import { Back, Badge, Heading } from "@/components/admin/Panel";
import { ReviewActions, ReviewEditForm } from "@/components/admin/ReviewAdmin";
import Stars from "@/components/store/Stars";

export const metadata = { title: "Review" };
export const dynamic = "force-dynamic";
const TONE = { PENDING: "PENDING", APPROVED: "DELIVERED", REJECTED: "CANCELLED" };

export default async function ReviewDetail({ params }) {
  const { access, allowed } = await pageGate("reviews.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="product reviews" />;
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const r = await prisma.review.findUnique({
    where: { id },
    select: {
      id: true, rating: true, title: true, body: true, images: true, status: true, rejectReason: true, createdAt: true, updatedAt: true, moderatedAt: true,
      product: { select: { name: true, slug: true } },
      user: { select: { id: true, firstName: true, lastName: true, email: true } },
      order: { select: { number: true, status: true } },
      moderatedBy: { select: { firstName: true, lastName: true } },
    },
  });
  if (!r) notFound();
  const images = Array.isArray(r.images) ? r.images : [];
  const perms = { moderate: can(access, "reviews.moderate"), delete: can(access, "reviews.delete") };
  const label = `${r.rating}★ review of “${r.product.name}”`;
  return (
    <>
      <Back href="/admin/reviews">Back to reviews</Back>
      <Heading eyebrow="Content / reviews" title={r.title || "Review"} description={`For ${r.product.name}, written ${moment(r.createdAt)}.`} />
      <div className="ops-review-detail">
        <section className="ops-card">
          <div className="ops-review-head">
            <Stars value={r.rating} size={18} />
            <Badge value={TONE[r.status]} label={REVIEW_STATUS_LABEL[r.status]} />
          </div>
          <p className="ops-review-text">{r.body}</p>
          {images.length > 0 && (
            <div className="ops-review-photos">
              {images.map((src) => (
                <a key={src} href={src} target="_blank" rel="noreferrer">
                  <Image src={src} alt="Customer photo" width={140} height={140} />
                </a>
              ))}
            </div>
          )}
          {r.status === "REJECTED" && r.rejectReason && <p className="ops-help">Reason shown to the customer: {r.rejectReason}</p>}
          <ReviewActions id={r.id} status={r.status} can={perms} label={label} after="/admin/reviews" />
        </section>
        <aside className="ops-card ops-review-meta">
          <p className="ops-label">Details</p>
          <dl>
            <dt>Product</dt>
            <dd>
              <Link href={`/products/${r.product.slug}`} target="_blank">
                {r.product.name}
              </Link>
            </dd>
            <dt>Customer</dt>
            <dd>
              {r.user.firstName} {r.user.lastName}
              <small>{r.user.email}</small>
            </dd>
            <dt>Shown publicly as</dt>
            <dd>
              {r.user.firstName} {r.user.lastName ? `${r.user.lastName[0]}.` : ""}
            </dd>
            <dt>Purchase</dt>
            <dd>{r.order ? `Verified purchase · order ${r.order.number}` : "No delivered order linked (no Verified badge)"}</dd>
            <dt>Last change</dt>
            <dd>{moment(r.updatedAt)}</dd>
            {r.moderatedAt && (
              <>
                <dt>Moderated</dt>
                <dd>
                  {moment(r.moderatedAt)}
                  {r.moderatedBy ? ` by ${r.moderatedBy.firstName} ${r.moderatedBy.lastName}` : ""}
                </dd>
              </>
            )}
          </dl>
        </aside>
      </div>
      {can(access, "reviews.edit") && <ReviewEditForm review={{ id: r.id, rating: r.rating, title: r.title, body: r.body, images }} />}
    </>
  );
}
