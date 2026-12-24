"use server";

import { contactTeams, isContactTeamId, type ContactTeamId } from "@/data/contact-teams";
import { footerContact } from "@/data/footer";
import { getPublishedServiceOptions } from "@/lib/services";
import { sendResendEmail } from "@/lib/send-resend-email";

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
  // Set these server-only inbox addresses, along with RESEND_API_KEY and RESEND_FROM_EMAIL, in .env.local.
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
  };

  if (getText(formData, "website")) {
    return errorState("We couldn't send that request. Please try again.", values);
  }

  const services = await getPublishedServiceOptions();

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

  const routingTeam = intent === "booking" ? "sales" : team;
  const recipient = process.env[teamInboxEnvironment[routingTeam]]?.trim();
  const routingLabel = contactTeams.find((contactTeam) => contactTeam.id === routingTeam)?.label ?? "selected team";
  if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient) || /[\r\n]/.test(recipient)) {
    return errorState(
      `The ${routingLabel} inbox isn't configured, so this request wasn't sent.`,
      values,
    );
  }

  const teamDetail = team === "sales"
    ? [`Company: ${values.company || "Not provided"}`, `Service: ${services.find((service) => service.slug === values.service)?.title}`]
    : team === "support"
      ? [`Product or service: ${values.productOrService}`]
      : team === "hr"
        ? [`Role of interest: ${values.role}`]
        : [`Subject: ${values.subject}`];

  const emailText = intent === "booking"
    ? [
        "Consultation request",
        `Topic: ${values.consultationTopic === "other" ? "Not sure / something else" : services.find((service) => service.slug === values.consultationTopic)?.title ?? "Not selected"}`,
        `Brief description: ${values.consultationDescription || "Not provided"}`,
        `Duration: ${values.meetingLength} minutes`,
        `Preferred date: ${values.preferredDate}`,
        `Preferred time (Nepal): ${values.preferredTime}`,
        `Name: ${values.name}`,
        `Email: ${values.email}`,
        `Phone: ${values.phone || "Not provided"}`,
      ].join("\n")
    : [
        `Team: ${routingLabel}`,
        `Name: ${values.name}`,
        `Email: ${values.email}`,
        `Phone: ${values.phone || "Not provided"}`,
        ...teamDetail,
        "",
        "Message:",
        values.message,
      ].join("\n");

  const emailResult = await sendResendEmail({
    to: recipient,
    replyTo: values.email,
    subject: intent === "booking" ? "New consultation booking request" : `New ${routingLabel} contact request`,
    text: emailText,
  });
  if (emailResult === "sender-not-configured") {
    return errorState(
      `The email sender isn't configured, so this request wasn't sent. You can email ${footerContact.email} instead.`,
      values,
    );
  }
  if (emailResult === "failed") {
    return errorState(
      `We couldn't send your ${intent === "booking" ? "booking request" : "message"}. Please try again or email ${footerContact.email}.`,
      values,
    );
  }

  return {
    status: "success",
    message: intent === "booking" ? "Your booking request was sent." : "Your message was sent.",
    fieldErrors: {},
    values: { ...emptyValues, intent, team },
  };
}
