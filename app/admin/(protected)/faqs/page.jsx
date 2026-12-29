import Link from "next/link";
import { Plus } from "lucide-react";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { plainText } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import AccessDenied from "@/components/admin/AccessDenied";
import { RowActions } from "@/components/admin/ContentAdmin";
import { Badge, Heading } from "@/components/admin/Panel";

export const metadata = { title: "FAQs" };
export const dynamic = "force-dynamic";

export default async function FaqAdmin() {
  const { access, allowed } = await pageGate("faqs.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="FAQs" />;
  const faqs = await prisma.faq.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
  const canEdit = can(access, "faqs.edit"),
    canPublish = can(access, "faqs.publish"),
    canDelete = can(access, "faqs.delete");
  return (
    <>
      <Heading
        eyebrow="Content / FAQs"
        title="FAQs"
        description="Questions and answers on the FAQ page, shown as an accordion in this order. Edit the FAQ page's title, intro and SEO under Pages."
      >
        <span className="ops-actions">
          {can(access, "pages.view") && (
            <Link className="ops-btn" href="/admin/pages">
              FAQ page & SEO
            </Link>
          )}
          {can(access, "faqs.create") && (
            <Link className="ops-btn ops-primary" href="/admin/faqs/new">
              <Plus size={15} aria-hidden /> New FAQ
            </Link>
          )}
        </span>
      </Heading>
      {faqs.length ? (
        <div className="ops-scroll" tabIndex={0} role="region" aria-label="FAQs">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Question</th>
                <th>Category</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {faqs.map((f, i) => (
                <tr key={f.id}>
                  <td data-label="#">{i + 1}</td>
                  <td data-label="Question">
                    <span className="ops-content-title">
                      {f.question}
                      <small>{plainText(f.answer, 110)}</small>
                    </span>
                  </td>
                  <td data-label="Category">{f.category}</td>
                  <td data-label="Status">
                    <Badge value={f.published ? "LIVE" : "DRAFT"} label={f.published ? "Published" : "Unpublished"} />
                  </td>
                  <td>
                    <RowActions
                      endpoint={`admin/faqs/${f.id}`}
                      name={f.question.length > 60 ? `${f.question.slice(0, 57)}…` : f.question}
                      published={f.published}
                      canPublish={canPublish}
                      canMove={canEdit}
                      move={{ up: i > 0, down: i < faqs.length - 1 }}
                      editHref={canEdit ? `/admin/faqs/${f.id}` : undefined}
                      canDelete={canDelete}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="ops-empty">No FAQs yet.</p>
      )}
    </>
  );
}
