import { containsInsensitive } from "@/lib/database-query";

export const NEWSLETTER_FILTERS = [
  ["all", "All subscribers"],
  ["confirmed", "Confirmed"],
  ["pending", "Pending confirmation"],
  ["unsubscribed", "Unsubscribed"],
];

export const NEWSLETTER_SORTS = ["newest", "oldest", "email"];

export function normalizeNewsletterFilters(params = {}) {
  const value = (key) => Array.isArray(params[key]) ? params[key][0] : params[key];
  const requestedStatus = value("status");
  const requestedSort = value("sort");
  const requestedPage = Number.parseInt(value("page"), 10);
  return {
    q: String(value("q") || "").trim().slice(0, 254),
    status: NEWSLETTER_FILTERS.some(([key]) => key === requestedStatus) ? requestedStatus : "all",
    sort: NEWSLETTER_SORTS.includes(requestedSort) ? requestedSort : "newest",
    page: Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, 100000) : 1,
  };
}

export function newsletterWhere({ q = "", status = "all" } = {}) {
  return {
    ...(status === "confirmed"
      ? { confirmedAt: { not: null }, unsubscribedAt: null }
      : status === "pending"
        ? { confirmedAt: null, unsubscribedAt: null }
        : status === "unsubscribed"
          ? { unsubscribedAt: { not: null } }
          : {}),
    ...(q ? { email: containsInsensitive(q) } : {}),
  };
}

export function newsletterOrderBy(sort) {
  if (sort === "oldest") return [{ createdAt: "asc" }, { id: "asc" }];
  if (sort === "email") return [{ email: "asc" }, { id: "asc" }];
  return [{ createdAt: "desc" }, { id: "desc" }];
}

export function newsletterPageWindow(filteredTotal, requestedPage, pageSize) {
  const totalPages = Math.max(1, Math.ceil(filteredTotal / pageSize));
  const page = Math.min(requestedPage, totalPages);
  return { page, pageSize, totalPages, skip: (page - 1) * pageSize, take: pageSize };
}

export function newsletterStatus(subscriber) {
  if (subscriber.unsubscribedAt) return "unsubscribed";
  return subscriber.confirmedAt ? "confirmed" : "pending";
}
