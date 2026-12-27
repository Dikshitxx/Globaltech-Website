import { prisma } from "@/lib/prisma";
import { can } from "./permissions.js";

const activityLabels = {
  product: "product",
  service: "service",
  client: "client",
  testimonial: "testimonial",
};

function groupActivity(rows) {
  const groups = [];
  for (const row of rows) {
    const last = groups.at(-1);
    const related = last && row.actorId !== null && last.actorId === row.actorId &&
      last.targetType === row.targetType &&
      last.createdAt.getTime() - row.createdAt.getTime() <= 15 * 60 * 1000;
    if (related) {
      last.entries.push(row);
      continue;
    }
    groups.push({
      id: row.id,
      actorId: row.actorId,
      actorName: row.actor ? `${row.actor.firstName} ${row.actor.lastName}`.trim() : "Unknown account",
      targetType: row.targetType,
      createdAt: row.createdAt,
      entries: [row],
    });
  }
  return groups.map((group) => ({
    ...group,
    summary: group.entries.length > 1
      ? `${group.entries.length} ${activityLabels[group.targetType] ?? "content"} changes`
      : group.entries[0].summary,
  })).slice(0, 6);
}

export async function getAdminDashboard(access) {
  const canProducts = can(access, "products.view");
  const canServices = can(access, "services.view");
  const canClients = can(access, "clients.view");
  const canTestimonials = can(access, "testimonials.view");
  const canMessages = can(access, "messages.view");
  const activityTypes = [
    canProducts && "product",
    canServices && "service",
    canClients && "client",
    canTestimonials && "testimonial",
  ].filter(Boolean);

  const [
    productCount,
    serviceCount,
    clientCount,
    productDraftCount,
    serviceDraftCount,
    testimonialDraftCount,
    productDraftRows,
    serviceDraftRows,
    testimonialDraftRows,
    products,
    services,
    clients,
    testimonials,
    activity,
    unreadEnquiryCount,
    unreadEnquiries,
  ] = await Promise.all([
    canProducts ? prisma.product.count() : Promise.resolve(null),
    canServices ? prisma.service.count() : Promise.resolve(null),
    canClients ? prisma.client.count() : Promise.resolve(null),
    canProducts ? prisma.product.count({ where: { published: false } }) : Promise.resolve(0),
    canServices ? prisma.service.count({ where: { published: false } }) : Promise.resolve(0),
    canTestimonials ? prisma.testimonial.count({ where: { active: false } }) : Promise.resolve(0),
    canProducts
      ? prisma.product.findMany({
          where: { published: false },
          select: { id: true, name: true, updatedAt: true },
          orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
          take: 5,
        })
      : Promise.resolve([]),
    canServices
      ? prisma.service.findMany({
          where: { published: false },
          select: { id: true, title: true, updatedAt: true },
          orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
          take: 5,
        })
      : Promise.resolve([]),
    canTestimonials
      ? prisma.testimonial.findMany({
          where: { active: false },
          select: { id: true, clientName: true, updatedAt: true },
          orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
          take: 5,
        })
      : Promise.resolve([]),
    canProducts
      ? prisma.product.findMany({
          select: { id: true, name: true, updatedAt: true, published: true },
          orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
          take: 5,
        })
      : Promise.resolve([]),
    canServices
      ? prisma.service.findMany({
          select: { id: true, title: true, updatedAt: true, published: true },
          orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
          take: 5,
        })
      : Promise.resolve([]),
    canClients
      ? prisma.client.findMany({
          select: { id: true, name: true, updatedAt: true, active: true },
          orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
          take: 5,
        })
      : Promise.resolve([]),
    canTestimonials
      ? prisma.testimonial.findMany({
          select: { id: true, clientName: true, updatedAt: true, active: true },
          orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
          take: 5,
        })
      : Promise.resolve([]),
    activityTypes.length
      ? prisma.auditLog.findMany({
          where: { targetType: { in: activityTypes } },
          select: {
            id: true,
            actorId: true,
            summary: true,
            targetType: true,
            createdAt: true,
            actor: { select: { firstName: true, lastName: true } },
          },
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          take: 30,
        })
      : Promise.resolve([]),
    canMessages ? prisma.contactMessage.count({ where: { read: false } }) : Promise.resolve(null),
    canMessages
      ? prisma.contactMessage.findMany({
          where: { read: false },
          select: { id: true, name: true, subject: true, createdAt: true },
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          take: 5,
        })
      : Promise.resolve([]),
  ]);

  const updatedContent = [
    ...products.map((row) => ({
      id: row.id,
      name: row.name,
      type: "Product",
      updatedAt: row.updatedAt,
      status: row.published ? "Published" : "Draft",
      href: `/admin/products/${row.id}`,
    })),
    ...services.map((row) => ({
      id: row.id,
      name: row.title,
      type: "Service",
      updatedAt: row.updatedAt,
      status: row.published ? "Published" : "Draft",
      href: `/admin/services/${row.id}`,
    })),
    ...clients.map((row) => ({
      id: row.id,
      name: row.name,
      type: "Client",
      updatedAt: row.updatedAt,
      status: row.active ? "Active" : "Inactive",
      href: `/admin/clients/${row.id}`,
    })),
    ...testimonials.map((row) => ({
      id: row.id,
      name: row.clientName,
      type: "Testimonial",
      updatedAt: row.updatedAt,
      status: row.active ? "Published" : "Draft",
      href: `/admin/testimonials/${row.id}`,
    })),
  ].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

  const drafts = [
    ...productDraftRows
      .map((row) => ({ id: row.id, name: row.name, type: "Product", updatedAt: row.updatedAt, href: `/admin/products/${row.id}` })),
    ...serviceDraftRows
      .map((row) => ({ id: row.id, name: row.title, type: "Service", updatedAt: row.updatedAt, href: `/admin/services/${row.id}` })),
    ...testimonialDraftRows
      .map((row) => ({ id: row.id, name: row.clientName, type: "Testimonial", updatedAt: row.updatedAt, href: `/admin/testimonials/${row.id}` })),
  ].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());

  return {
    metrics: [
      ...(productCount === null ? [] : [{ label: "Products", value: productCount, href: "/admin/products", icon: "products" }]),
      ...(serviceCount === null ? [] : [{ label: "Services", value: serviceCount, href: "/admin/services", icon: "services" }]),
      ...(clientCount === null ? [] : [{ label: "Clients", value: clientCount, href: "/admin/clients", icon: "clients" }]),
      ...(!canProducts && !canServices && !canTestimonials
        ? []
        : [{ label: "Drafts to publish", value: productDraftCount + serviceDraftCount + testimonialDraftCount, icon: "drafts" }]),
      ...(unreadEnquiryCount === null
        ? []
        : [{ label: "Unread enquiries", value: unreadEnquiryCount, href: "/admin/messages?filter=unread", icon: "messages" }]),
    ],
    updatedContent: updatedContent.slice(0, 6),
    drafts: drafts.slice(0, 5),
    activity: groupActivity(activity),
    unreadEnquiryCount,
    unreadEnquiries,
  };
}
