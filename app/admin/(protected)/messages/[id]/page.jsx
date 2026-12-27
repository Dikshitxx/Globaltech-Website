import Link from "next/link";
import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { idSchema } from "@/lib/admin/policies";
import { moment } from "@/lib/admin/directory";
import { prisma } from "@/lib/prisma";
import AccessDenied from "@/components/admin/AccessDenied";
import { MessageActions, ReplyForm } from "@/components/admin/ContentAdmin";
import { Back, Badge, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Message" };
export const dynamic = "force-dynamic";

export default async function MessagePage({ params }) {
  const { id: raw } = await params;
  if (!idSchema.safeParse(Number(raw)).success) notFound();
  const { access, allowed } = await pageGate("messages.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="contact messages" />;
  const id = Number(raw);
  let message = await prisma.contactMessage.findUnique({
    where: { id },
    include: {
      repliedBy: { select: { firstName: true, lastName: true } },
      product: { select: { id: true, name: true } },
      service: { select: { id: true, title: true } },
    },
  });
  if (!message) notFound();
  // Opening a message marks it read.
  if (!message.read)
    message = await prisma.contactMessage.update({
      where: { id },
      data: { read: true, readAt: new Date() },
      include: {
        repliedBy: { select: { firstName: true, lastName: true } },
        product: { select: { id: true, name: true } },
        service: { select: { id: true, title: true } },
      },
    });
  const replier = message.repliedBy ? [message.repliedBy.firstName, message.repliedBy.lastName].filter(Boolean).join(" ") : "";
  return (
    <>
      <Back href="/admin/messages">Back to messages</Back>
      <Heading eyebrow="Content / messages" title={message.subject} description={`From ${message.name}, received ${moment(message.createdAt)}.`}>
        <MessageActions id={message.id} read={message.read} subject={message.subject} canDelete={can(access, "messages.delete")} />
      </Heading>
      <div className="ops-invoice-stack">
        <section className="ops-card">
          <p className="ops-label">Sender</p>
          <dl className="ops-msg-meta">
            <dt>Name</dt>
            <dd>{message.name}</dd>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${message.email}`}>{message.email}</a>
            </dd>
            {message.phone && (
              <>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${message.phone.replace(/[^\d+]/g, "")}`}>{message.phone}</a>
                </dd>
              </>
            )}
            <dt>Status</dt>
            <dd>
              <Badge value={message.repliedAt ? "DELIVERED" : "VIEWED"} label={message.repliedAt ? `Replied ${moment(message.repliedAt)}${replier ? ` by ${replier}` : ""}` : "Read"} />
            </dd>
            <dt>Type</dt>
            <dd>{message.source === "consultation" ? "Consultation request" : message.source === "demo" ? "Product demo" : "Contact message"}</dd>
            {message.product && (
              <>
                <dt>Related product</dt>
                <dd>{can(access, "products.view") ? <Link href={`/admin/products/${message.product.id}`}>{message.product.name}</Link> : message.product.name}</dd>
              </>
            )}
            {message.service && (
              <>
                <dt>Related service</dt>
                <dd>{can(access, "services.view") ? <Link href={`/admin/services/${message.service.id}`}>{message.service.title}</Link> : message.service.title}</dd>
              </>
            )}
          </dl>
        </section>
        <section className="ops-card">
          <p className="ops-label">Message</p>
          <p className="ops-msg-body">{message.message}</p>
        </section>
        {message.reply && (
          <section className="ops-card">
            <p className="ops-label">Last reply sent</p>
            <p className="ops-msg-body">{message.reply}</p>
          </section>
        )}
        {can(access, "messages.reply") && (
          <section className="ops-card">
            <p className="ops-label">{message.reply ? "Send another reply" : "Reply by email"}</p>
            <ReplyForm id={message.id} subject={message.subject} to={message.email} />
          </section>
        )}
      </div>
    </>
  );
}
