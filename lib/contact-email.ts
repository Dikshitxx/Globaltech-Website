import "server-only";

import nodemailer from "nodemailer";
import { renderGlobalTechEmail } from "@/lib/globaltech-email";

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
  source: "contact" | "consultation" | "demo";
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

function safeMailErrorContext(error: unknown) {
  const context: { errorType: string; code?: string; command?: string; responseCode?: number } = {
    errorType: error instanceof Error && /^[A-Za-z][A-Za-z0-9]{0,63}$/.test(error.name)
      ? error.name
      : "UnknownError",
  };
  if (!(error instanceof Error)) return context;

  if ("code" in error && typeof error.code === "string" && /^[A-Z0-9_]{1,32}$/.test(error.code)) {
    context.code = error.code;
  }
  if ("command" in error && typeof error.command === "string" && /^[A-Z _-]{1,32}$/.test(error.command)) {
    context.command = error.command;
  }
  if ("responseCode" in error && typeof error.responseCode === "number" && Number.isInteger(error.responseCode) && error.responseCode >= 100 && error.responseCode <= 599) {
    context.responseCode = error.responseCode;
  }
  return context;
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
  } catch (error) {
    console.error("SMTP email delivery failed.", safeMailErrorContext(error));
    return "failed";
  } finally {
    transport?.close();
  }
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
  const reference = { label: "Inquiry reference", value: String(inquiry.id) };
  const adminEmail = renderGlobalTechEmail({
    heading: "New website inquiry",
    paragraphs: [`Subject: ${inquiry.subject}`, ...detailLines],
    reference,
  });
  const acknowledgement = inquiry.source === "demo"
    ? {
        subject: "Your Product Demo Request Has Been Received | GlobalTech",
        heading: "Your product demo request has been received",
        paragraphs: [
          `Thank you for your interest in ${inquiry.productName || "GlobalTech"}.`,
          "We have received your product demonstration request. Our team will review your requirements and contact you to discuss the next steps.",
          "We look forward to showing you how our solution can support your business.",
        ],
      }
    : inquiry.source === "consultation"
      ? {
          subject: "Thank You for Requesting a Consultation | GlobalTech",
          heading: "Thank you for requesting a consultation",
          paragraphs: [
            "Thank you for considering GlobalTech for your business needs.",
            "We have received your consultation request. Our team will review the information and contact you to discuss how we can assist.",
            "We appreciate the opportunity to connect with you.",
          ],
        }
      : {
          subject: "We've Received Your Inquiry | GlobalTech",
          heading: "We've received your inquiry",
          paragraphs: [
            "Thank you for contacting GlobalTech.",
            "We have successfully received your inquiry. Our team will review your message and get back to you.",
            "We appreciate your interest in GlobalTech.",
          ],
        };
  const customerEmail = renderGlobalTechEmail({
    heading: acknowledgement.heading,
    greetingName: inquiry.name,
    paragraphs: acknowledgement.paragraphs,
    reference,
  });

  const notificationRecipients = [
    process.env.CONTACT_NOTIFICATION_EMAIL?.trim() ?? "",
    inquiry.additionalNotificationEmail?.trim() ?? "",
  ].filter((recipient, index, recipients) =>
    isEmail(recipient) && recipients.findIndex((value) => value.toLowerCase() === recipient.toLowerCase()) === index,
  );
  const notificationEmails = notificationRecipients.map((to) =>
    adminEmail ? deliver({
      to,
      subject: `New website inquiry: ${subject || "Contact request"}`,
      text: adminEmail.text,
      html: adminEmail.html,
    }) : Promise.resolve("not-configured" as const),
  );
  const results = await Promise.all([
    ...(notificationEmails.length ? notificationEmails : [Promise.resolve("invalid-config" as const)]),
    customerEmail ? deliver({
      to: inquiry.email,
      subject: acknowledgement.subject,
      text: customerEmail.text,
      html: customerEmail.html,
    }) : Promise.resolve("not-configured" as const),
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
  return sendBrandedEmail(to, subject, { paragraphs: message.split(/\n\s*\n/).filter(Boolean) }, replyTo);
}

export async function sendBrandedEmail(
  to: string,
  subject: string,
  content: Parameters<typeof renderGlobalTechEmail>[0],
  replyTo?: string,
): Promise<Delivery> {
  const email = renderGlobalTechEmail(content);
  if (!email) return "not-configured";
  if (!isEmail(to) || (replyTo && !isEmail(replyTo)) || /[\r\n]/.test(subject)) return "invalid-config";
  return deliver({ to, subject, text: email.text, html: email.html, ...(replyTo ? { replyTo } : {}) });
}

export async function sendTestimonialAcknowledgement(to: string, name: string, id: number): Promise<Delivery> {
  return sendBrandedEmail(to, "Thank You for Sharing Your Experience with GlobalTech!", {
    heading: "Thank you for sharing your experience",
    greetingName: name,
    paragraphs: [
      "Thank you for taking the time to share your experience with GlobalTech.",
      "We truly appreciate your feedback. Your experience and suggestions help us continuously improve our products and services.",
      "Your testimonial has been successfully received and is currently awaiting review by our team. It will only appear on our website if approved.",
      "Thank you for being part of our journey.",
    ],
    reference: { label: "Submission reference", value: String(id) },
    action: { label: "View testimonials", url: "/testimonials" },
  });
}
