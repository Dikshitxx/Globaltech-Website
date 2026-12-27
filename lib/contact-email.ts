import "server-only";

import nodemailer from "nodemailer";

type Delivery = "sent" | "not-configured" | "invalid-config" | "failed";

type Email = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

type InquiryEmail = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  productName?: string | null;
  serviceName?: string | null;
  additionalNotificationEmail?: string | null;
};

const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function isEmail(value: string) {
  return !/[\r\n]/.test(value) && emailPattern.test(value);
}

function senderAddress(value: string) {
  if (/[\r\n]/.test(value)) return "";
  const address = value.match(/<([^<>]+)>/)?.[1]?.trim() ?? value.trim();
  return isEmail(address) ? address : "";
}

function readSmtpConfig():
  | { status: "ready"; host: string; port: number; secure: boolean; user: string; pass: string; from: string }
  | { status: "not-configured" | "invalid-config" } {
  const host = process.env.SMTP_HOST?.trim() ?? "";
  const portText = process.env.SMTP_PORT?.trim() ?? "";
  const secureText = process.env.SMTP_SECURE?.trim().toLowerCase() ?? "";
  const user = process.env.SMTP_USER?.trim() ?? "";
  const pass = process.env.SMTP_PASS ?? "";
  const from = process.env.MAIL_FROM?.trim() ?? "";

  if (!host || !portText || !secureText || !user || !pass || !from) {
    return { status: "not-configured" };
  }

  if (/[\r\n]/.test(host) || !/^\d{1,5}$/.test(portText) || !["true", "false"].includes(secureText)) {
    return { status: "invalid-config" };
  }

  const port = Number(portText);
  const secure = secureText === "true";
  if (
    port < 1 ||
    port > 65535 ||
    !senderAddress(from) ||
    (port === 465 && !secure) ||
    (port === 587 && secure)
  ) {
    return { status: "invalid-config" };
  }

  return { status: "ready", host, port, secure, user, pass, from };
}

async function deliver(email: Email): Promise<Delivery> {
  const config = readSmtpConfig();
  if (config.status !== "ready") return config.status;
  if (!isEmail(email.to) || (email.replyTo && !isEmail(email.replyTo)) || /[\r\n]/.test(email.subject)) {
    return "invalid-config";
  }

  let transport: ReturnType<typeof nodemailer.createTransport> | undefined;
  try {
    transport = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      requireTLS: config.port === 587,
      auth: { user: config.user, pass: config.pass },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
      tls: { minVersion: "TLSv1.2" },
    });
    await transport.sendMail({
      from: config.from,
      to: email.to,
      ...(email.replyTo ? { replyTo: email.replyTo } : {}),
      subject: email.subject,
      text: email.text,
      ...(email.html ? { html: email.html } : {}),
    });
    return "sent";
  } catch {
    return "failed";
  } finally {
    transport?.close();
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

function brandedEmail(heading: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f3f7fb;font-family:Arial,sans-serif;color:#172033"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fff;border:1px solid #dce7f3;border-radius:12px"><tr><td style="padding:22px 28px;background:#087bee;color:#fff;font-size:18px;font-weight:700">GlobalTech</td></tr><tr><td style="padding:28px"><h1 style="margin:0 0 16px;font-size:22px;line-height:1.3">${escapeHtml(heading)}</h1>${body}<p style="margin:24px 0 0;color:#64748b;font-size:13px">GlobalTech · Business technology solutions</p></td></tr></table></td></tr></table></body></html>`;
}

function logDelivery(messageId: number, kind: string, result: Delivery) {
  if (result === "sent") return;
  const context = { messageId, kind };
  if (result === "failed") {
    console.error("Contact email delivery failed.", context);
  } else {
    console.warn("Contact email was not sent because its mail configuration is incomplete or invalid.", context);
  }
}

export async function sendInquiryEmails(inquiry: InquiryEmail) {
  const config = readSmtpConfig();
  if (config.status !== "ready") {
    logDelivery(inquiry.id, "company-notification", config.status);
    logDelivery(inquiry.id, "visitor-confirmation", config.status);
    return { notificationSent: false, confirmationSent: false };
  }

  const subject = inquiry.subject.replace(/[\x00-\x1f\x7f]+/g, " ").trim().slice(0, 100);
  const detailLines = [
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    `Phone: ${inquiry.phone || "Not provided"}`,
    ...(inquiry.productName ? [`Product: ${inquiry.productName}`] : []),
    ...(inquiry.serviceName ? [`Service: ${inquiry.serviceName}`] : []),
    "",
    "Message:",
    inquiry.message,
  ];
  const detailsHtml = detailLines
    .map((line) => line ? `<p style="margin:0 0 8px;line-height:1.6">${escapeHtml(line)}</p>` : "<br>")
    .join("");
  const notificationHtml = brandedEmail(
    "New website inquiry",
    `<p style="margin:0 0 16px;line-height:1.6"><strong>Subject:</strong> ${escapeHtml(inquiry.subject)}</p>${detailsHtml}`,
  );
  const acknowledgementHtml = brandedEmail(
    "We received your inquiry",
    `<p style="margin:0 0 12px;line-height:1.6">Hello ${escapeHtml(inquiry.name)},</p><p style="margin:0 0 12px;line-height:1.6">Thank you for contacting GlobalTech. Your inquiry has been received.</p><p style="margin:0;line-height:1.6"><strong>Subject:</strong> ${escapeHtml(inquiry.subject)}</p>`,
  );

  const notificationRecipients = [
    process.env.CONTACT_NOTIFICATION_EMAIL?.trim() ?? "",
    inquiry.additionalNotificationEmail?.trim() ?? "",
  ].filter((recipient, index, recipients) =>
    isEmail(recipient) && recipients.findIndex((value) => value.toLowerCase() === recipient.toLowerCase()) === index,
  );
  const notificationEmails = notificationRecipients.map((to) =>
    deliver({
      to,
      subject: `New website inquiry: ${subject || "Contact request"}`,
      text: ["New website inquiry", `Subject: ${inquiry.subject}`, "", ...detailLines].join("\n"),
      html: notificationHtml,
    }),
  );
  const results = await Promise.all([
    ...(notificationEmails.length ? notificationEmails : [Promise.resolve("invalid-config" as const)]),
    deliver({
      to: inquiry.email,
      subject: "We received your inquiry | GlobalTech",
      text: `Hello ${inquiry.name},\n\nThank you for contacting GlobalTech. Your inquiry has been received.\n\nSubject: ${inquiry.subject}\n\nGlobalTech`,
      html: acknowledgementHtml,
    }),
  ]);
  results.slice(0, -1).forEach((result, index) => logDelivery(inquiry.id, `company-notification-${index + 1}`, result));
  const confirmation = results.at(-1) ?? "failed";
  logDelivery(inquiry.id, "visitor-confirmation", confirmation);
  return {
    notificationSent: results.slice(0, -1).length > 0 && results.slice(0, -1).every((result) => result === "sent"),
    confirmationSent: confirmation === "sent",
  };
}

export async function sendAdminReplyEmail(to: string, subject: string, message: string, replyTo?: string): Promise<Delivery> {
  return deliver({ to, subject, text: message, ...(replyTo ? { replyTo } : {}) });
}
