import Link from "next/link";
import { Plus, Tags } from "lucide-react";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { blogArticlePath } from "@/lib/blog-routes";
import { moment } from "@/lib/admin/directory";
import { prisma } from "@/lib/prisma";
import AccessDenied from "@/components/admin/AccessDenied";
import { RowActions } from "@/components/admin/ContentAdmin";
import { Badge, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Blog" };
export const dynamic = "force-dynamic";

const PAGE = 25;
const FILTERS = [
  ["all", "All"],
  ["published", "Published"],
  ["draft", "Drafts"],
];

export default async function BlogAdmin({ searchParams }) {
  const { access, allowed } = await pageGate("blog.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="the blog" />;
  const sp = await searchParams;
  const status = FILTERS.some(([k]) => k === sp?.status) ? sp.status : "all";
  const q = String(sp?.q || "").trim().slice(0, 100);
  const where = {
    ...(status === "published" ? { published: true } : status === "draft" ? { published: false } : {}),
    ...(q ? { title: { contains: q } } : {}),
  };
  const total = await prisma.blogPost.count({ where });
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const page = Math.min(Math.max(1, Number.parseInt(sp?.page, 10) || 1), pages);
  const posts = await prisma.blogPost.findMany({
    where,
    orderBy: [{ updatedAt: "desc" }],
    skip: (page - 1) * PAGE,
    take: PAGE,
    select: { id: true, title: true, slug: true, published: true, publishedAt: true, updatedAt: true, category: { select: { name: true } }, author: { select: { firstName: true, lastName: true } } },
  });
  const now = new Date();
  const canEdit = can(access, "blog.edit"),
    canPublish = can(access, "blog.publish"),
    canDelete = can(access, "blog.delete");
  const href = (part) => {
    const p = new URLSearchParams(Object.entries({ status: status === "all" ? "" : status, q, ...part }).filter(([, v]) => v));
    return `/admin/blog${p.size ? `?${p}` : ""}`;
  };
  return (
    <>
      <Heading eyebrow="Content / blog" title="Blog" description="Write and publish posts for the website blog. Drafts and scheduled posts stay hidden until their publish date.">
        <span className="ops-actions">
          {can(access, "blog.taxonomy") && (
            <Link className="ops-btn" href="/admin/blog/taxonomy">
              <Tags size={15} aria-hidden /> Categories & tags
            </Link>
          )}
          {can(access, "blog.create") && (
            <Link className="ops-btn ops-primary" href="/admin/blog/new">
              <Plus size={15} aria-hidden /> New post
            </Link>
          )}
        </span>
      </Heading>
      <form className="ops-filters" action="/admin/blog">
        <nav className="ops-segment" aria-label="Post status">
          {FILTERS.map(([k, label]) => (
            <Link key={k} href={href({ status: k === "all" ? "" : k, page: "" })} aria-current={k === status ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        {status !== "all" && <input type="hidden" name="status" value={status} />}
        <label>
          <span className="ops-sr">Search posts</span>
          <input name="q" defaultValue={q} placeholder="Search titles" maxLength={100} />
        </label>
        <button className="ops-btn ops-primary">Search</button>
      </form>
      {posts.length ? (
        <div className="ops-scroll" tabIndex={0} role="region" aria-label="Blog posts">
          <table>
            <thead>
              <tr>
                <th>Post</th>
                <th>Category</th>
                <th>Status</th>
                <th>Publish date</th>
                <th>Updated</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => {
                const scheduled = p.published && p.publishedAt && p.publishedAt > now;
                return (
                  <tr key={p.id}>
                    <td data-label="Post">
                      <span className="ops-content-title">
                        {p.published && !scheduled ? (
                          <a href={blogArticlePath(p.slug)} target="_blank" rel="noreferrer">
                            {p.title}
                          </a>
                        ) : (
                          p.title
                        )}
                        <small>
                          {blogArticlePath(p.slug)}
                          {p.author ? ` · ${[p.author.firstName, p.author.lastName].filter(Boolean).join(" ")}` : ""}
                        </small>
                      </span>
                    </td>
                    <td data-label="Category">{p.category?.name || "—"}</td>
                    <td data-label="Status">
                      <Badge value={p.published ? (scheduled ? "PENDING" : "LIVE") : "DRAFT"} label={p.published ? (scheduled ? "Scheduled" : "Published") : "Draft"} />
                    </td>
                    <td data-label="Publish date">{p.publishedAt ? moment(p.publishedAt) : "—"}</td>
                    <td data-label="Updated">{moment(p.updatedAt)}</td>
                    <td>
                      <RowActions
                        endpoint={`admin/blog/${p.id}`}
                        name={p.title}
                        published={p.published}
                        canPublish={canPublish}
                        editHref={canEdit ? `/admin/blog/${p.id}` : undefined}
                        canDelete={canDelete}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="ops-empty">{q || status !== "all" ? "No posts match this filter." : "No blog posts yet. Write the first one."}</p>
      )}
      {pages > 1 && (
        <footer className="ops-pager">
          <span>
            Page {page} / {pages} · {total} posts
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
