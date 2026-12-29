import { contactDetails } from "@/data/contact";

const COMPANY_NAME = "Global Tech Solution Pvt. Ltd.";
const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

function safeHttpsUrl(value) {
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.hostname === "localhost" ||
      url.hostname.endsWith(".localhost") ||
      url.hostname === "127.0.0.1" ||
      url.hostname === "[::1]"
    ) return null;
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

export function getPublicSiteUrl() {
  const siteUrl = safeHttpsUrl(process.env.NEXT_PUBLIC_SITE_URL?.trim() || "");
  if (!siteUrl) return null;
  const url = new URL(siteUrl);
  return url.pathname === "/" && !url.search && !url.hash ? url.origin : null;
}

export function getApplicationBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "";
  try {
    const url = new URL(configured);
    const localDevelopment = process.env.NODE_ENV !== "production" && url.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname);
    if ((!localDevelopment && !safeHttpsUrl(configured)) || url.username || url.password) return null;
    if (url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch {
    return null;
  }
}

function getPublicLogoUrl() {
  return safeHttpsUrl(process.env.EMAIL_LOGO_URL?.trim() || "");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function safeLink(value, siteUrl) {
  try {
    const url = siteUrl ? new URL(value, `${siteUrl}/`) : new URL(value);
    if (url.protocol === "https:") return url.toString();
    if (process.env.NODE_ENV !== "production" && url.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname)) return url.toString();
    return null;
  } catch {
    return null;
  }
}

/**
 * @param {{ heading?: string, greetingName?: string, paragraphs?: string[], reference?: { label: string, value: string } | null, action?: { label: string, url: string } | null, unsubscribeUrl?: string | null, contact?: { email?: string, address?: string } }} [options]
 */
export function renderGlobalTechEmail({ heading, greetingName, paragraphs = [], reference, action, unsubscribeUrl, contact = contactDetails } = {}) {
  const siteUrl = getPublicSiteUrl();
  const logoUrl = getPublicLogoUrl();
  const contactEmail = String(contact.email || contactDetails.email);
  const contactAddress = String(contact.address || contactDetails.address);

  const cleanHeading = String(heading || COMPANY_NAME).trim();
  const cleanParagraphs = paragraphs.map((paragraph) => String(paragraph));
  const actionUrl = action ? safeLink(action.url, siteUrl) : null;
  const safeUnsubscribeUrl = unsubscribeUrl ? safeLink(unsubscribeUrl, siteUrl) : null;
  const referenceLine = reference ? `${reference.label}: ${reference.value}` : "";
  const greeting = greetingName ? `Hello ${greetingName},` : "Hello,";
  const text = [
    cleanHeading,
    "",
    greeting,
    "",
    ...cleanParagraphs,
    ...(referenceLine ? ["", referenceLine] : []),
    ...(actionUrl ? ["", `${action.label}: ${actionUrl}`] : []),
    "",
    "Warm regards,",
    "Team GlobalTech",
    "",
    COMPANY_NAME,
    contactAddress,
    contactEmail,
    ...(siteUrl ? [siteUrl] : []),
    ...(safeUnsubscribeUrl ? ["", `Unsubscribe: ${safeUnsubscribeUrl}`] : []),
    `${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.`,
  ].join("\n");

  const paragraphHtml = cleanParagraphs
    .map((paragraph) => `<p style="margin:0 0 16px;color:#334155;font-size:15px;line-height:1.65">${escapeHtml(paragraph).replace(/\n/g, "<br>")}</p>`)
    .join("");
  const referenceHtml = reference
    ? `<p style="margin:20px 0 0;padding:12px 14px;border:1px solid #dce7f3;border-radius:6px;background:#f5f8fc;color:#24364d;font-size:14px;line-height:1.5"><strong>${escapeHtml(reference.label)}:</strong> ${escapeHtml(reference.value)}</p>`
    : "";
  const actionHtml = actionUrl
    ? `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:22px 0"><tr><td bgcolor="#087bee" style="border-radius:6px"><a href="${escapeHtml(actionUrl)}" style="display:inline-block;padding:12px 20px;border:1px solid #087bee;border-radius:6px;color:#ffffff;font-size:14px;font-weight:bold;text-decoration:none">${escapeHtml(action.label)}</a></td></tr></table>`
    : "";
  const unsubscribeHtml = safeUnsubscribeUrl
    ? `<p style="margin:14px 0 0;color:#64748b;font-size:12px;line-height:1.5"><a href="${escapeHtml(safeUnsubscribeUrl)}" style="color:#52647d;text-decoration:underline">Unsubscribe from the newsletter</a></p>`
    : "";
  const brandHeader = logoUrl
    ? `${siteUrl ? `<a href="${escapeHtml(siteUrl)}" style="text-decoration:none">` : ""}<img src="${escapeHtml(logoUrl)}" alt="${COMPANY_NAME}" width="180" style="display:block;width:180px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none">${siteUrl ? "</a>" : ""}`
    : `<span style="display:block;color:#ffffff;font-size:20px;font-weight:bold;line-height:1.3">GlobalTech</span><span style="display:block;margin-top:4px;color:#d2d9e8;font-size:12px;line-height:1.4">${COMPANY_NAME}</span>`;
  const websiteFooter = siteUrl
    ? `<p style="margin:0;font-size:12px;line-height:1.5"><a href="${escapeHtml(siteUrl)}" style="color:#087bee;text-decoration:underline">${escapeHtml(siteUrl)}</a></p>`
    : "";
  const policyFooter = siteUrl
    ? `<a href="${escapeHtml(`${siteUrl}/privacy-policy`)}" style="color:#52647d;text-decoration:underline">Privacy Policy</a> · <a href="${escapeHtml(`${siteUrl}/terms-of-service`)}" style="color:#52647d;text-decoration:underline">Terms of Service</a>`
    : "";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(cleanHeading)}</title></head><body style="margin:0;padding:0;background:#f3f6fb;font-family:Arial,Helvetica,sans-serif;color:#172033"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#f3f6fb"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #dce7f3;border-radius:10px"><tr><td style="padding:22px 26px;background:#050c22;border-radius:10px 10px 0 0">${brandHeader}</td></tr><tr><td style="padding:28px 26px"><h1 style="margin:0 0 20px;color:#111827;font-size:22px;line-height:1.35">${escapeHtml(cleanHeading)}</h1><p style="margin:0 0 16px;color:#24364d;font-size:15px;line-height:1.6">${escapeHtml(greeting)}</p>${paragraphHtml}${referenceHtml}${actionHtml}<p style="margin:24px 0 0;color:#334155;font-size:15px;line-height:1.6">Warm regards,<br><strong>Team GlobalTech</strong></p></td></tr><tr><td style="padding:18px 26px;background:#f7f9fc;border-top:1px solid #e4eaf2;border-radius:0 0 10px 10px"><p style="margin:0 0 6px;color:#172033;font-size:13px;font-weight:bold">${COMPANY_NAME}</p><p style="margin:0 0 5px;color:#52647d;font-size:12px;line-height:1.5">${escapeHtml(contactAddress)}</p><p style="margin:0 0 5px;font-size:12px;line-height:1.5"><a href="mailto:${escapeHtml(contactEmail)}" style="color:#087bee;text-decoration:underline">${escapeHtml(contactEmail)}</a></p>${websiteFooter}${unsubscribeHtml}<p style="margin:14px 0 0;color:#64748b;font-size:11px;line-height:1.5">&copy; ${new Date().getFullYear()} ${COMPANY_NAME}. All rights reserved.${policyFooter ? ` ${policyFooter}` : ""}</p></td></tr></table></td></tr></table></body></html>`;
  return { html, text };
}
