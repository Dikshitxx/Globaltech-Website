import "server-only";

import { prisma } from "@/lib/prisma";
import {
  NEWSLETTER_FILTERS,
  newsletterPageWindow,
  newsletterOrderBy,
  newsletterStatus,
  newsletterWhere,
  normalizeNewsletterFilters,
} from "./newsletter-query.js";
export { NEWSLETTER_FILTERS, normalizeNewsletterFilters, newsletterStatus };

const subscriberSelect = {
  id: true,
  email: true,
  createdAt: true,
  confirmedAt: true,
  unsubscribedAt: true,
};

export async function listAdminNewsletterSubscribers({ q, status, sort, page, pageSize = 25 }) {
  const where = newsletterWhere({ q, status });
  const [total, confirmed, pending, unsubscribed, filteredTotal] = await Promise.all([
    prisma.newsletterSubscriber.count(),
    prisma.newsletterSubscriber.count({ where: { confirmedAt: { not: null }, unsubscribedAt: null } }),
    prisma.newsletterSubscriber.count({ where: { confirmedAt: null, unsubscribedAt: null } }),
    prisma.newsletterSubscriber.count({ where: { unsubscribedAt: { not: null } } }),
    prisma.newsletterSubscriber.count({ where }),
  ]);
  const pagination = newsletterPageWindow(filteredTotal, page, pageSize);
  const rows = await prisma.newsletterSubscriber.findMany({
    where,
    orderBy: newsletterOrderBy(sort),
    skip: pagination.skip,
    take: pagination.take,
    select: subscriberSelect,
  });
  return {
    counts: { total, confirmed, pending, unsubscribed },
    rows: rows.map((row) => ({ ...row, status: newsletterStatus(row) })),
    page: pagination.page,
    pageSize: pagination.pageSize,
    totalPages: pagination.totalPages,
    filteredTotal,
  };
}

export async function getAdminNewsletterSubscriber(id) {
  return prisma.newsletterSubscriber.findUnique({
    where: { id },
    select: {
      ...subscriberSelect,
      confirmationSentAt: true,
      confirmationExpiresAt: true,
      updatedAt: true,
    },
  });
}

export async function exportAdminNewsletterSubscribers(filters) {
  const rows = await prisma.newsletterSubscriber.findMany({
    where: newsletterWhere(filters),
    orderBy: newsletterOrderBy(filters.sort),
    select: subscriberSelect,
  });
  return rows.map((row) => ({ ...row, status: newsletterStatus(row) }));
}
