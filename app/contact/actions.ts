"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { contactTeams, isContactTeamId, type ContactTeamId } from "@/data/contact-teams";
import { savePublicInquiry } from "@/lib/contact-messages";
import { clientIp, enforceRateLimit, rateLimitKey } from "@/lib/rateLimit";
import { getPublishedServiceOptions } from "@/lib/services";
import { readContactSettings } from "@/lib/site-settings";

export type ContactIntent = "message" | "booking";

export type ContactFieldName =
  | "team"
  | "name"
  | "email"
  | "phone"
  | "company"
  | "service"
  | "productOrService"
  | "role"
  | "subject"
  | "consultationTopic"
  | "consultationDescription"
  | "meetingLength"
  | "preferredDate"
  | "preferredTime"
  | "message";

export type ContactFormValues = {
  intent: ContactIntent;
  team: ContactTeamId;
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  productOrService: string;
  role: string;
  subject: string;
  consultationTopic: string;
  consultationDescription: string;
  meetingLength: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
  submissionToken: string;
};

export type ContactFormState = {
  status: "idle" | "error" | "success";
  message: string;
  fieldErrors: Partial<Record<ContactFieldName, string>>;
  values: ContactFormValues;
};

const emptyValues: ContactFormValues = {
  intent: "message",
  team: "general",
  name: "",
  email: "",
  phone: "",
  company: "",
  service: "",
  productOrService: "",
  role: "",
  subject: "",
  consultationTopic: "",
  consultationDescription: "",
  meetingLength: "30",
  preferredDate: "",
  preferredTime: "",
  message: "",
  submissionToken: "",
};

const meetingLengths = ["15", "30", "60"];
const meetingTimes = [
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "1:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
];

const teamInboxEnvironment: Record<ContactTeamId, string> = {
  sales: "CONTACT_EMAIL_SALES",
  support: "CONTACT_EMAIL_SUPPORT",
  hr: "CONTACT_EMAIL_HR",
  general: "CONTACT_EMAIL_GENERAL",
};

function nepalToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: "year" | "month" | "day") =>
    parts.find((item) => item.type === type)?.value ?? "";

  return `${part("year")}-${part("month")}-${part("day")}`;
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().startsWith(value);
}

function getText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function errorState(
  message: string,
  values: ContactFormValues,
  fieldErrors: ContactFormState["fieldErrors"] = {},
): ContactFormState {
  return { status: "error", message, fieldErrors, values };
}

export async function sendContactForm(
  _previousState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const submittedTeam = getText(formData, "team");
  const intent: ContactIntent = getText(formData, "intent") === "booking" ? "booking" : "message";
  const team = isContactTeamId(submittedTeam) ? submittedTeam : "general";
  const values: ContactFormValues = {
    intent,
    team,
    name: getText(formData, "name").slice(0, 120),
    email: getText(formData, "email").slice(0, 254),
    phone: getText(formData, "phone").slice(0, 40),
    company: getText(formData, "company").slice(0, 120),
    service: getText(formData, "service"),
    productOrService: getText(formData, "productOrService").slice(0, 160),
    role: getText(formData, "role").slice(0, 160),
    subject: getText(formData, "subject").slice(0, 160),
    consultationTopic: getText(formData, "consultationTopic"),
    consultationDescription: getText(formData, "consultationDescription").slice(0, 5000),
    meetingLength: getText(formData, "meetingLength"),
    preferredDate: getText(formData, "preferredDate"),
    preferredTime: getText(formData, "preferredTime"),
    message: getText(formData, "message").slice(0, 5000),
    submissionToken: getText(formData, "submissionToken"),
  };

  if (!(await readContactSettings()).formEnabled) {
    return errorState("The contact form is temporarily unavailable. Please use the contact details to reach our team.", values);
  }

  if (getText(formData, "website")) {
    return errorState("We couldn't send that request. Please try again.", values);
  }

  let services;
  try {
    services = await getPublishedServiceOptions();
  } catch (error) {
    console.error("Contact form options could not be loaded.", {
      code: error && typeof error === "object" && "code" in error && typeof error.code === "string" ? error.code.slice(0, 20) : "unknown",
    });
    return errorState("We couldn't process your request. Please try again shortly.", values);
  }

  const fieldErrors: ContactFormState["fieldErrors"] = {};
  if (!values.name || values.name.length < 2) fieldErrors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    fieldErrors.email = "Enter a valid email address.";
  }
  if (values.phone && !/^[+0-9().\-\s]{7,40}$/.test(values.phone)) {
    fieldErrors.phone = "Enter a valid phone number, or leave this blank.";
  }

  if (intent === "booking") {
    const selectedService = services.find((service) => service.slug === values.consultationTopic);
    if (values.consultationTopic !== "other" && !selectedService) {
      fieldErrors.consultationTopic = "Select a topic.";
    }
    if (values.consultationTopic === "other" && !values.consultationDescription) {
      fieldErrors.consultationDescription = "Briefly describe what you need.";
    }
    if (!meetingLengths.includes(values.meetingLength)) {
      fieldErrors.meetingLength = "Choose a meeting length.";
    }
    if (!isValidDate(values.preferredDate)) {
      fieldErrors.preferredDate = "Choose a valid date.";
    } else if (values.preferredDate < nepalToday()) {
      fieldErrors.preferredDate = "Choose today or a future date.";
    } else if (new Date(`${values.preferredDate}T12:00:00.000Z`).getUTCDay() === 6) {
      fieldErrors.preferredDate = "Office hours are Sunday to Friday.";
    }
    if (!meetingTimes.includes(values.preferredTime)) {
      fieldErrors.preferredTime = "Choose a time in Nepal office hours.";
    }
  } else {
    if (!isContactTeamId(submittedTeam)) fieldErrors.team = "Choose a team.";
    if (team === "sales") {
      if (!services.some((service) => service.slug === values.service)) {
        fieldErrors.service = "Choose a service from the list.";
      }
    } else if (team === "support" && !values.productOrService) {
      fieldErrors.productOrService = "Enter the product or service.";
    } else if (team === "hr" && !values.role) {
      fieldErrors.role = "Enter the role you’re interested in.";
    } else if (team === "general" && !values.subject) {
      fieldErrors.subject = "Enter a subject.";
    }
    if (!values.message) fieldErrors.message = "Add a message.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return errorState("Please check the highlighted fields.", values, fieldErrors);
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(values.submissionToken)) {
    return errorState("Refresh the page and try sending your request again.", values);
  }

  const service = intent === "booking"
    ? services.find((option) => option.slug === values.consultationTopic)
    : team === "sales"
      ? services.find((option) => option.slug === values.service)
      : undefined;
  const teamLabel = contactTeams.find((contactTeam) => contactTeam.id === team)?.label ?? "General";
  const topic = values.consultationTopic === "other"
    ? "Not sure / something else"
    : service?.title ?? "General consultation";
  const subject = intent === "booking"
    ? `Consultation request: ${topic}`
    : team === "sales"
      ? `Sales inquiry: ${service?.title ?? "Service"}`
      : team === "support"
        ? `Support request: ${values.productOrService}`
        : team === "hr"
          ? `Career inquiry: ${values.role}`
          : values.subject;
  const message = intent === "booking"
    ? [
        `Consultation topic: ${topic}`,
        `Description: ${values.consultationDescription || "Not provided"}`,
        `Duration: ${values.meetingLength} minutes`,
        `Preferred date: ${values.preferredDate}`,
        `Preferred time (Nepal): ${values.preferredTime}`,
      ].join("\n")
    : [
        `Team: ${teamLabel}`,
        ...(team === "sales" ? [`Company: ${values.company || "Not provided"}`, `Service: ${service?.title ?? "Not selected"}`] : []),
        ...(team === "support" ? [`Product or service: ${values.productOrService}`] : []),
        ...(team === "hr" ? [`Role of interest: ${values.role}`] : []),
        "",
        values.message,
      ].join("\n");

  try {
    const requestHeaders = await headers();
    await enforceRateLimit(rateLimitKey(`public-contact:${clientIp({ headers: requestHeaders })}`), 5, 15 * 60 * 1000);
    await savePublicInquiry({
      submissionToken: values.submissionToken,
      source: intent === "booking" ? "consultation" : "contact",
      name: values.name,
      email: values.email,
      phone: values.phone || null,
      subject: subject.slice(0, 191),
      message,
      serviceId: service?.id ?? null,
      additionalNotificationEmail: process.env[teamInboxEnvironment[intent === "booking" ? "sales" : team]]?.trim() || null,
    });
  } catch (error) {
    const rateLimited = error && typeof error === "object" && "status" in error && error.status === 429;
    if (rateLimited) return errorState("Too many requests. Please wait a few minutes and try again.", values);
    console.error("Contact form submission could not be saved.", {
      code: error && typeof error === "object" && "code" in error && typeof error.code === "string" ? error.code.slice(0, 20) : "unknown",
    });
    return errorState("We couldn't save your request. Please try again shortly.", values);
  }

  return {
    status: "success",
    message: intent === "booking" ? "Your consultation request was received." : "Your message was received.",
    fieldErrors: {},
    values: { ...emptyValues, submissionToken: randomUUID(), intent, team },
  };
}
