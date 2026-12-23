import Link from "next/link";
import { Plus } from "lucide-react";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { moment } from "@/lib/admin/directory";
import { ensureSystemPages, pageHref } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import AccessDenied from "@/components/admin/AccessDenied";
import { RowActions } from "@/components/admin/ContentAdmin";
import { Badge, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Pages" };
export const dynamic = "force-dynamic";

const KIND = { BLOG: "Built-in · Blog", CONTACT: "Built-in · Contact", FAQ: "Built-in · FAQ", CUSTOM: "Custom" };

export default async function PagesAdmin() {
  const { access, allowed } = await pageGate("pages.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="website pages" />;
  await ensureSystemPages();
  const pages = await prisma.contentPage.findMany({
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: { id: true, kind: true, title: true, slug: true, published: true, showInFooter: true, updatedAt: true },
  });
  const canEdit = can(access, "pages.edit"),
    canPublish = can(access, "pages.publish"),
    canDelete = can(access, "pages.delete");
  return (
    <>
      <Heading
        eyebrow="Content / pages"
        title="Pages"
        description="Every page linked from the website footer: About, policies, your own custom pages, and the built-in Blog, Contact and FAQ pages. Only published pages marked for the footer appear there, in this order."
      >
        {can(access, "pages.create") && (
          <Link className="ops-btn ops-primary" href="/admin/pages/new">
            <Plus size={15} aria-hidden /> New page
          </Link>
        )}
      </Heading>
      {pages.length ? (
        <div className="ops-scroll" tabIndex={0} role="region" aria-label="Pages">
          <table>
            <thead>
              <tr>
                <th>Page</th>
                <th>Type</th>
                <th>Status</th>
                <th>Footer</th>
                <th>Updated</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((p, i) => (
                <tr key={p.id}>
                  <td data-label="Page">
                    <span className="ops-content-title">
                      {p.published ? (
                        <a href={pageHref(p)} target="_blank" rel="noreferrer">
                          {p.title}
                        </a>
                      ) : (
                        p.title
                      )}
                      <small>{pageHref(p)}</small>
                    </span>
                  </td>
                  <td data-label="Type">{KIND[p.kind]}</td>
                  <td data-label="Status">
                    <Badge value={p.published ? "LIVE" : "DRAFT"} label={p.published ? "Published" : "Unpublished"} />
                  </td>
                  <td data-label="Footer">{p.showInFooter ? "Shown" : "Hidden"}</td>
                  <td data-label="Updated">{moment(p.updatedAt)}</td>
                  <td>
                    <RowActions
                      endpoint={`admin/pages/${p.id}`}
                      name={p.title}
                      published={p.published}
                      canPublish={canPublish}
                      canMove={canEdit}
                      move={{ up: i > 0, down: i < pages.length - 1 }}
                      editHref={canEdit ? `/admin/pages/${p.id}` : undefined}
                      canDelete={canDelete && p.kind === "CUSTOM"}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="ops-empty">No pages yet.</p>
      )}
    </>
  );
}
