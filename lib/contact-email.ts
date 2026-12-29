import "server-only";

import nodemailer from "nodemailer";
import { renderGlobalTechEmail } from "@/lib/globaltech-email";
import { getEffectiveSmtpConfig, readContactSettings } from "@/lib/site-settings";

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

async function deliver(email: Email, configured?: Awaited<ReturnType<typeof getEffectiveSmtpConfig>>): Promise<Delivery> {
  const config = configured ?? await getEffectiveSmtpConfig();
  if (config.status !== "ready") return config.status;
  if (!isEmail(email.to) || (email.replyTo && !isEmail(email.replyTo)) || /[\r\n]/.test(email.subject)) {
    return "invalid-config";
  }
  const smtp = config.config;

  let transport: ReturnType<typeof nodemailer.createTransport> | undefined;
  try {
    transport = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      requireTLS: smtp.port === 587,
      auth: { user: smtp.username, pass: smtp.password },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
      tls: { minVersion: "TLSv1.2" },
    });
    await transport.sendMail({
      from: smtp.fromAddress,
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
  const [config, settings] = await Promise.all([getEffectiveSmtpConfig(), readContactSettings()]);
  if (config.status !== "ready") {
    logDelivery(inquiry.id, "company-notification", config.status);
    if (settings.autoReply) logDelivery(inquiry.id, "visitor-confirmation", config.status);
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
    contact: settings,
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
    contact: settings,
  });

  const notificationRecipients = [
    settings.notifyEmail?.trim() ?? "",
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
    }, config) : Promise.resolve("not-configured" as const),
  );
  const notificationResults = await Promise.all(notificationEmails);
  notificationResults.forEach((result, index) => logDelivery(inquiry.id, `company-notification-${index + 1}`, result));
  let confirmationSent = false;
  if (settings.autoReply && customerEmail) {
    const confirmation = await deliver({
      to: inquiry.email,
      subject: acknowledgement.subject,
      text: customerEmail.text,
      html: customerEmail.html,
    }, config);
    logDelivery(inquiry.id, "visitor-confirmation", confirmation);
    confirmationSent = confirmation === "sent";
  }
  return { notificationSent: notificationResults.length > 0 && notificationResults.every((result) => result === "sent"), confirmationSent };
}

export async function sendSmtpTestEmail(to: string): Promise<Delivery> {
  const config = await getEffectiveSmtpConfig();
  if (config.status !== "ready") return config.status;
  const settings = await readContactSettings();
  const email = renderGlobalTechEmail({ heading: "SMTP configuration test", paragraphs: ["This test message confirms that the GlobalTech website can send email with its current SMTP configuration."], contact: settings });
  if (!email) return "not-configured";
  return deliver({ to, subject: "GlobalTech SMTP test message", text: email.text, html: email.html }, config);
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
  const settings = await readContactSettings();
  const email = renderGlobalTechEmail({ ...content, contact: settings });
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
