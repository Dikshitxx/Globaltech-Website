import { HttpError, parse } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { containsInsensitive } from "@/lib/database-query";
import { audit } from "./rbac.js";
import {
  clientBody,
  clientIdSchema,
  testimonialBody,
  testimonialIdSchema,
} from "./client-policies.js";

const missing = (what) => new HttpError(404, `${what} not found.`);

export async function listAdminClients({ q = "", status = "all" } = {}) {
  return prisma.client.findMany({
    where: {
      ...(status === "active" ? { active: true } : status === "inactive" ? { active: false } : {}),
      ...(q ? { name: containsInsensitive(q) } : {}),
    },
    orderBy: [{ position: "asc" }, { id: "asc" }],
    select: {
      id: true,
      name: true,
      logo: true,
      logoAlt: true,
      position: true,
      active: true,
      featured: true,
      onClientsPage: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function getAdminClient(idInput) {
  const id = parse(clientIdSchema, idInput);
  const client = await prisma.client.findUnique({ where: { id } });
  if (!client) throw missing("Client");
  return client;
}

export async function saveAdminClient(req, user, idInput, input) {
  const value = parse(clientBody, input);
  const id = idInput === undefined ? null : parse(clientIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const existing = id
      ? await tx.client.findUnique({ where: { id }, select: { id: true, name: true, active: true } })
      : null;
    if (id && !existing) throw missing("Client");
    const client = existing
      ? await tx.client.update({
          where: { id },
          data: {
            name: value.name,
            logo: value.logo,
            logoAlt: value.logoAlt,
            position: value.position,
            active: value.active ?? existing.active,
            featured: value.featured,
            onClientsPage: value.onClientsPage,
          },
          select: { id: true, name: true },
        })
      : await tx.client.create({
          data: {
            name: value.name,
            logo: value.logo,
            logoAlt: value.logoAlt,
            position: value.position,
            active: value.active ?? false,
            featured: value.featured,
            onClientsPage: value.onClientsPage,
          },
          select: { id: true, name: true },
        });
    await audit(tx, {
      actor: user,
      req,
      action: existing ? "client.update" : "client.create",
      targetType: "client",
      targetId: client.id,
      summary: `${existing ? "Updated" : "Created"} client “${client.name}”`,
    });
    return client;
  });
}

export async function setAdminClientActive(req, user, idInput, active) {
  const id = parse(clientIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const existing = await tx.client.findUnique({ where: { id }, select: { id: true, name: true } });
    if (!existing) throw missing("Client");
    const client = await tx.client.update({ where: { id }, data: { active }, select: { id: true, active: true } });
    await audit(tx, {
      actor: user,
      req,
      action: active ? "client.activate" : "client.deactivate",
      targetType: "client",
      targetId: id,
      summary: `${active ? "Activated" : "Deactivated"} client “${existing.name}”`,
    });
    return client;
  });
}

export async function moveAdminClient(req, user, idInput, direction) {
  const id = parse(clientIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const rows = await tx.client.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }], select: { id: true } });
    const current = rows.findIndex((row) => row.id === id);
    if (current < 0) throw missing("Client");
    const target = direction === "up" ? current - 1 : current + 1;
    if (target < 0 || target >= rows.length) return false;
    [rows[current], rows[target]] = [rows[target], rows[current]];
    for (const [index, row] of rows.entries())
      await tx.client.update({ where: { id: row.id }, data: { position: (index + 1) * 10 } });
    await audit(tx, { actor: user, req, action: "client.reorder", targetType: "client", targetId: id, summary: `Moved a client ${direction}` });
    return true;
  });
}

export async function deleteAdminClient(req, user, idInput) {
  const id = parse(clientIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const client = await tx.client.findUnique({ where: { id }, select: { id: true, name: true } });
    if (!client) throw missing("Client");
    await audit(tx, { actor: user, req, action: "client.delete", targetType: "client", targetId: id, summary: `Deleted client “${client.name}”` });
    await tx.client.delete({ where: { id } });
    return { id };
  });
}

const testimonialSelect = {
  id: true,
  quote: true,
  clientName: true,
  email: true,
  consentAt: true,
  position: true,
  company: true,
  companyLogo: true,
  avatarUrl: true,
  clientType: true,
  city: true,
  latitude: true,
  longitude: true,
  active: true,
  featured: true,
  sample: true,
  status: true,
  source: true,
  originTag: true,
  reviewedAt: true,
  version: true,
  displayOrder: true,
  createdAt: true,
  updatedAt: true,
};

function testimonialWhere({ q = "", status = "all" } = {}) {
  return {
    ...(status === "active" ? { active: true } : status === "inactive" ? { active: false } : ["PENDING", "APPROVED", "REJECTED"].includes(status) ? { status } : {}),
    ...(q ? { OR: [
      { clientName: containsInsensitive(q) },
      { company: containsInsensitive(q) },
      { quote: containsInsensitive(q) },
    ] } : {}),
  };
}

export async function listAdminTestimonials({ q = "", status = "all", page = 1, pageSize = 25 } = {}) {
  return prisma.testimonial.findMany({
    where: testimonialWhere({ q, status }),
    orderBy: [{ displayOrder: "asc" }, { id: "asc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
    select: testimonialSelect,
  });
}

export function countAdminTestimonials(filters = {}) {
  return prisma.testimonial.count({ where: testimonialWhere(filters) });
}

export async function getAdminTestimonialCounts() {
  const [all, pending, approved, rejected, active, inactive] = await Promise.all([
    prisma.testimonial.count(),
    prisma.testimonial.count({ where: { status: "PENDING" } }),
    prisma.testimonial.count({ where: { status: "APPROVED" } }),
    prisma.testimonial.count({ where: { status: "REJECTED" } }),
    prisma.testimonial.count({ where: { active: true } }),
    prisma.testimonial.count({ where: { active: false } }),
  ]);
  return { all, PENDING: pending, APPROVED: approved, REJECTED: rejected, active, inactive };
}

export async function getDuplicateTestimonialIds() {
  const rows = await prisma.testimonial.findMany({ select: { id: true, clientName: true, company: true, quote: true } });
  const firstByContent = new Map();
  const duplicates = new Set();
  for (const row of rows) {
    const key = [row.clientName, row.company || "", row.quote].map((value) => value.trim().replace(/\s+/g, " ").toLocaleLowerCase()).join("\u0000");
    const existing = firstByContent.get(key);
    if (existing !== undefined) {
      duplicates.add(existing);
      duplicates.add(row.id);
    } else firstByContent.set(key, row.id);
  }
  return [...duplicates];
}

export async function getAdminTestimonial(idInput) {
  const id = parse(testimonialIdSchema, idInput);
  const testimonial = await prisma.testimonial.findUnique({ where: { id }, select: testimonialSelect });
  if (!testimonial) throw missing("Testimonial");
  return testimonial;
}

export async function saveAdminTestimonial(req, user, idInput, input) {
  const value = parse(testimonialBody, input);
  const id = idInput === undefined ? null : parse(testimonialIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const existing = id
      ? await tx.testimonial.findUnique({ where: { id }, select: { id: true, clientName: true, active: true, featured: true, status: true, version: true } })
      : null;
    if (id && !existing) throw missing("Testimonial");
    if (existing && (value.expectedVersion === undefined || existing.version !== value.expectedVersion)) {
      throw new HttpError(409, "This testimonial changed in another session. Refresh and try again.");
    }
    const data = {
      quote: value.quote,
      clientName: value.clientName,
      position: value.position || null,
      company: value.company || null,
      companyLogo: value.companyLogo || null,
      avatarUrl: value.avatarUrl || null,
      clientType: value.clientType || null,
      city: value.city || null,
      latitude: value.latitude ?? null,
      longitude: value.longitude ?? null,
      ...(value.active === undefined ? (existing ? {} : { active: false }) : { active: value.active }),
      ...(value.featured === undefined ? (existing ? {} : { featured: false }) : { featured: value.featured }),
      sample: value.sample,
      displayOrder: value.displayOrder,
    };
    if (existing && value.featured === true && (existing.status !== "APPROVED" || (value.active ?? existing.active) !== true)) {
      throw new HttpError(409, "A testimonial can be featured only after it is approved and active.");
    }
    let testimonial;
    if (existing) {
      const updated = await tx.testimonial.updateMany({ where: { id, version: value.expectedVersion }, data: { ...data, version: { increment: 1 } } });
      if (!updated.count) throw new HttpError(409, "This testimonial changed in another session. Refresh and try again.");
      testimonial = await tx.testimonial.findUnique({ where: { id }, select: { id: true, clientName: true } });
    } else testimonial = await tx.testimonial.create({ data, select: { id: true, clientName: true } });
    await audit(tx, {
      actor: user,
      req,
      action: existing ? "testimonial.update" : "testimonial.create",
      targetType: "testimonial",
      targetId: testimonial.id,
      summary: `${existing ? "Updated" : "Created"} testimonial from “${testimonial.clientName}”`,
    });
    return testimonial;
  });
}

export async function moderateAdminTestimonial(req, user, idInput, input) {
  const id = parse(testimonialIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const existing = await tx.testimonial.findUnique({
      where: { id },
      select: { id: true, clientName: true, status: true, active: true, featured: true, version: true },
    });
    if (!existing) throw missing("Testimonial");
    if (existing.version !== input.expectedVersion) throw new HttpError(409, "This testimonial was changed by another admin. Refresh to see its current status.");

    let data;
    let auditAction;
    let summary;
    if (input.action === "approve") {
      if (existing.status !== "PENDING") throw new HttpError(409, `This testimonial is already ${existing.status.toLowerCase()}; refresh before taking another action.`);
      data = { status: "APPROVED", active: input.active, reviewedAt: new Date() };
      auditAction = "testimonial.approve";
      summary = `Approved testimonial from “${existing.clientName}”`;
    } else if (input.action === "reject") {
      if (existing.status !== "PENDING" && existing.status !== "APPROVED") throw new HttpError(409, "This testimonial is already rejected; refresh to see its current status.");
      data = { status: "REJECTED", reviewedAt: new Date() };
      auditAction = "testimonial.reject";
      summary = `Rejected testimonial from “${existing.clientName}”`;
    } else if (input.action === "active") {
      if (existing.status !== "APPROVED") throw new HttpError(409, "Only approved testimonials can be activated. Review the current status first.");
      data = { active: input.active };
      auditAction = input.active ? "testimonial.activate" : "testimonial.deactivate";
      summary = `${input.active ? "Activated" : "Deactivated"} testimonial from “${existing.clientName}”`;
    } else if (input.action === "featured") {
      if (input.featured && (existing.status !== "APPROVED" || !existing.active)) {
        throw new HttpError(409, "Only approved, active testimonials can be featured.");
      }
      data = { featured: input.featured };
      auditAction = input.featured ? "testimonial.feature" : "testimonial.unfeature";
      summary = `${input.featured ? "Featured" : "Unfeatured"} testimonial from “${existing.clientName}”`;
    } else {
      data = {
        clientName: input.clientName,
        position: input.position || null,
        company: input.company || null,
        quote: input.quote,
        companyLogo: input.companyLogo || null,
        avatarUrl: input.avatarUrl || null,
      };
      auditAction = "testimonial.content.update";
      summary = `Edited testimonial from “${existing.clientName}”`;
    }

    const updated = await tx.testimonial.updateMany({ where: { id, version: input.expectedVersion, status: existing.status }, data: { ...data, version: { increment: 1 } } });
    if (!updated.count) throw new HttpError(409, "This testimonial was changed by another admin. Refresh to see its current status.");
    const testimonial = await tx.testimonial.findUnique({ where: { id }, select: testimonialSelect });
    await audit(tx, { actor: user, req, action: auditAction, targetType: "testimonial", targetId: id, summary });
    return testimonial;
  });
}

export async function setAdminTestimonialActive(req, user, idInput, active) {
  const id = parse(testimonialIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const existing = await tx.testimonial.findUnique({ where: { id }, select: { id: true, clientName: true } });
    if (!existing) throw missing("Testimonial");
    const testimonial = await tx.testimonial.update({ where: { id }, data: { active }, select: { id: true, active: true } });
    await audit(tx, {
      actor: user,
      req,
      action: active ? "testimonial.publish" : "testimonial.unpublish",
      targetType: "testimonial",
      targetId: id,
      summary: `${active ? "Published" : "Unpublished"} testimonial from “${existing.clientName}”`,
    });
    return testimonial;
  });
}

export async function moveAdminTestimonial(req, user, idInput, direction) {
  const id = parse(testimonialIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const rows = await tx.testimonial.findMany({ orderBy: [{ displayOrder: "asc" }, { id: "asc" }], select: { id: true } });
    const current = rows.findIndex((row) => row.id === id);
    if (current < 0) throw missing("Testimonial");
    const target = direction === "up" ? current - 1 : current + 1;
    if (target < 0 || target >= rows.length) return false;
    [rows[current], rows[target]] = [rows[target], rows[current]];
    for (const [index, row] of rows.entries())
      await tx.testimonial.update({ where: { id: row.id }, data: { displayOrder: (index + 1) * 10 } });
    await audit(tx, { actor: user, req, action: "testimonial.reorder", targetType: "testimonial", targetId: id, summary: `Moved a testimonial ${direction}` });
    return true;
  });
}

export async function deleteAdminTestimonial(req, user, idInput) {
  const id = parse(testimonialIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const testimonial = await tx.testimonial.findUnique({ where: { id }, select: { id: true, clientName: true, source: true, status: true } });
    if (!testimonial) throw missing("Testimonial");
    if (testimonial.source === "CLIENT_SUBMITTED" && testimonial.status === "REJECTED") {
      throw new HttpError(409, "Rejected client-submitted testimonials must be retained.");
    }
    await audit(tx, { actor: user, req, action: "testimonial.delete", targetType: "testimonial", targetId: id, summary: `Deleted testimonial from “${testimonial.clientName}”` });
    await tx.testimonial.delete({ where: { id } });
    return { id };
  });
}
