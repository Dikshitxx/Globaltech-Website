"use client";

import { useActionState, useEffect, useState, type FormEvent } from "react";
import {
  sendContactForm,
  type ContactFieldName,
  type ContactFormState,
  type ContactIntent,
} from "@/app/contact/actions";
import RequestDemoForm from "@/components/request-demo/request-demo-form";
import { contactTeams, type ContactTeamId } from "@/data/contact-teams";
import type { DemoProduct, ProductSlug } from "@/data/products";

type ServiceOption = { slug: string; title: string };

const initialValues: ContactFormState["values"] = {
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

const initialState: ContactFormState = {
  status: "idle",
  message: "",
  fieldErrors: {},
  values: initialValues,
};

const fieldClassName =
  "min-h-12 w-full rounded-xl border border-[#DCE5F0] bg-white px-3.5 py-2.5 text-base text-[#111827] outline-none transition-[border-color,box-shadow] placeholder:text-[#94A3B8] focus:border-[#1685E8] focus:shadow-[0_0_0_3px_rgba(22,133,232,0.12)]";

const meetingLengths = ["15", "30", "60"] as const;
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

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p className="m-0 mt-1.5 text-sm leading-5 text-[#B42318]" id={id}>
      {message}
    </p>
  );
}

function MessageIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4 shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.6]" viewBox="0 0 20 20">
      <path d="M3.25 4.5h13.5v9.25H9l-4.5 3v-3H3.25V4.5Z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4 shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.6]" viewBox="0 0 20 20">
      <rect height="13.5" rx="2" width="14" x="3" y="4.5" />
      <path d="M6.5 2.75v3.5m7-3.5v3.5M3.5 8h13" />
    </svg>
  );
}

type TextInputProps = {
  id: string;
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  type?: "email" | "tel" | "text";
  autoComplete?: string;
  maxLength?: number;
};

function TextInput({
  id,
  label,
  name,
  value,
  onChange,
  error,
  required = false,
  type = "text",
  autoComplete,
  maxLength = 160,
}: TextInputProps) {
  return (
    <div className="min-w-0">
      <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor={id}>
        {label}{required && <span aria-hidden="true" className="text-[#087BEE]"> *</span>}
      </label>
      <input
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
        autoComplete={autoComplete}
        className={fieldClassName}
        maxLength={maxLength}
        name={name}
        onChange={(event) => onChange(event.currentTarget.value)}
        required={required}
        type={type}
        value={value}
        id={id}
      />
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

type TextAreaProps = {
  id: string;
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  rows?: number;
};

function TextArea({
  id,
  label,
  name,
  value,
  onChange,
  error,
  required = false,
  rows = 4,
}: TextAreaProps) {
  return (
    <div className="min-w-0">
      <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor={id}>
        {label}{required && <span aria-hidden="true" className="text-[#087BEE]"> *</span>}
      </label>
      <textarea
        aria-describedby={error ? `${id}-error` : undefined}
        aria-invalid={Boolean(error)}
        className={`${fieldClassName} min-h-28 resize-y leading-6`}
        maxLength={5000}
        name={name}
        onChange={(event) => onChange(event.currentTarget.value)}
        required={required}
        rows={rows}
        value={value}
        id={id}
      />
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export default function ContactForm({
  initialTeam,
  initialItem,
  initialMessageToken,
  initialDemoToken,
  initialProducts = [],
  serviceOptions,
  productOptions,
}: {
  initialTeam: ContactTeamId;
  initialItem: string;
  initialMessageToken: string;
  initialDemoToken: string;
  initialProducts?: ProductSlug[];
  serviceOptions: ServiceOption[];
  productOptions: DemoProduct[];
}) {
  const [state, formAction, pending] = useActionState(sendContactForm, {
    ...initialState,
    values: { ...initialValues, submissionToken: initialMessageToken },
  });
  const [intent, setIntent] = useState<ContactIntent | "demo">("message");
  const [clearedErrors, setClearedErrors] = useState<Set<ContactFieldName>>(() => new Set());
  const [clientErrors, setClientErrors] = useState<Partial<Record<ContactFieldName, string>>>({});
  const [draft, setDraft] = useState<ContactFormState["values"]>(() => ({
    ...initialValues,
    team: initialTeam,
    consultationTopic: initialItem,
  }));

  useEffect(() => {
    const selectBookingTab = () => {
      if (window.location.hash === "#booking") setIntent("booking");
      if (window.location.hash === "#demo") {
        setIntent("demo");
        document.getElementById("demo")?.scrollIntoView({ block: "start" });
      }
    };
    selectBookingTab();
    window.addEventListener("hashchange", selectBookingTab);
    return () => window.removeEventListener("hashchange", selectBookingTab);
  }, []);

  const selectedTeam = contactTeams.find((team) => team.id === draft.team) ?? contactTeams[3];
  const fieldError = (field: ContactFieldName) => {
    if (intent === "booking" && clientErrors[field]) return clientErrors[field];
    if (state.values.intent !== intent) return undefined;
    if (clearedErrors.has(field)) return undefined;
    if (intent === "message" && state.values.team !== draft.team && !["name", "email", "phone", "message"].includes(field)) {
      return undefined;
    }
    return state.fieldErrors[field];
  };
  const updateDraft = (field: ContactFieldName, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setClearedErrors((current) => {
      const next = new Set(current).add(field);
      if (field === "consultationTopic" && value !== "other") {
        next.add("consultationDescription");
      }
      return next;
    });
    setClientErrors((current) => {
      const next = { ...current };
      delete next[field];
      if (field === "consultationTopic" && value !== "other") {
        delete next.consultationDescription;
      }
      return next;
    });
  };
  const showStatus = intent !== "demo" && state.message && state.values.intent === intent &&
    (intent === "booking" || state.values.team === draft.team) && clearedErrors.size === 0;
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    setClearedErrors(new Set());
    if (intent !== "booking") return;

    const topicExists = draft.consultationTopic === "other" ||
      serviceOptions.some((service) => service.slug === draft.consultationTopic);
    const errors: Partial<Record<ContactFieldName, string>> = {};
    if (!topicExists) errors.consultationTopic = "Select a topic.";
    if (draft.consultationTopic === "other" && !draft.consultationDescription.trim()) {
      errors.consultationDescription = "Briefly describe what you need.";
    }
    if (!meetingLengths.includes(draft.meetingLength as (typeof meetingLengths)[number])) {
      errors.meetingLength = "Choose a meeting length.";
    }
    if (!draft.preferredDate) errors.preferredDate = "Choose a preferred date.";
    if (!meetingTimes.includes(draft.preferredTime)) {
      errors.preferredTime = "Choose a time in Nepal office hours.";
    }
    if (draft.name.trim().length < 2) errors.name = "Enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (draft.phone && !/^[+0-9().\-\s]{7,40}$/.test(draft.phone.trim())) {
      errors.phone = "Enter a valid phone number, or leave this blank.";
    }
    setClientErrors(errors);
    if (Object.keys(errors).length > 0) event.preventDefault();
  };

  return (
    <div
      className="rounded-[24px] border border-[#DCE7F3] bg-white p-5 shadow-[0_14px_44px_rgba(15,39,70,0.07)] sm:p-7 lg:p-8"
      id="contact-form"
    >
      <div aria-label="Choose how to contact us" className="mb-5 grid grid-cols-3 border-b border-[#E1E8EF]" role="group">
        <button
          aria-pressed={intent === "message"}
          className={`relative min-h-12 scroll-mt-24 px-2 text-center text-xs font-medium leading-tight transition-colors motion-reduce:transition-none sm:text-sm ${
            intent === "message"
              ? "text-[#087BEE] after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#087BEE]"
              : "text-[#64748B] hover:text-[#111827]"
          }`}
          onClick={() => setIntent("message")}
          type="button"
        >
          <span className="flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-2">
            <MessageIcon />
            Send a message
          </span>
        </button>
        <button
          aria-pressed={intent === "booking"}
          className={`relative min-h-12 px-2 text-center text-xs font-medium leading-tight transition-colors motion-reduce:transition-none sm:text-sm ${
            intent === "booking"
              ? "text-[#087BEE] after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#087BEE]"
              : "text-[#64748B] hover:text-[#111827]"
          }`}
          id="booking"
          onClick={() => setIntent("booking")}
          type="button"
        >
          <span className="flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-2">
            <CalendarIcon />
            Book a consultation
          </span>
        </button>
        <button
          aria-pressed={intent === "demo"}
          className={`relative min-h-12 px-2 text-center text-xs font-medium leading-tight transition-colors motion-reduce:transition-none sm:text-sm ${
            intent === "demo"
              ? "text-[#087BEE] after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#087BEE]"
              : "text-[#64748B] hover:text-[#111827]"
          }`}
          id="demo"
          onClick={() => setIntent("demo")}
          type="button"
        >
          <span className="flex flex-col items-center justify-center gap-1 sm:flex-row sm:gap-2">
            <CalendarIcon />
            Request a demo
          </span>
        </button>
      </div>

      <div hidden={intent !== "demo"}>
        <RequestDemoForm initialSubmissionToken={initialDemoToken} products={productOptions} selectedProducts={initialProducts} />
      </div>
      <form action={formAction} hidden={intent === "demo"} onSubmit={handleSubmit} noValidate>
          <div
            aria-hidden="true"
            className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
          >
            <label htmlFor="contact-website">Leave this field empty</label>
            <input autoComplete="off" id="contact-website" name="website" tabIndex={-1} type="text" />
          </div>

      <input name="intent" type="hidden" value={intent} />
      <input name="submissionToken" type="hidden" value={state.values.submissionToken || initialMessageToken} />
      {intent === "booking" && <input name="team" type="hidden" value={draft.team} />}

      <div className="mb-5">
        <h2 className="m-0 text-2xl font-semibold tracking-[-0.04em] text-[#111827] sm:text-3xl">
          {intent === "booking" ? "Request a consultation" : "Tell us what you need"}
        </h2>
        <p className="mb-0 mt-2 text-sm leading-6 text-[#52647D]">
          {intent === "booking"
            ? "Choose a topic, add a description, and pick a preferred time."
            : "Share a few details and we can direct your message to the right team."}
        </p>
      </div>

      {intent === "booking" ? (
        <div aria-label="Consultation request" role="group">
          <div className="mb-4 min-w-0">
            <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="consultation-topic">
              What do you need advice on? <span aria-hidden="true" className="text-[#087BEE]">*</span>
            </label>
            <select
              aria-describedby={fieldError("consultationTopic") ? "consultation-topic-error" : undefined}
              aria-invalid={Boolean(fieldError("consultationTopic"))}
              className={fieldClassName}
              name="consultationTopic"
              onChange={(event) => updateDraft("consultationTopic", event.currentTarget.value)}
              required
              value={draft.consultationTopic}
              id="consultation-topic"
            >
              <option value="">Select a topic</option>
              {serviceOptions.map((service) => (
                <option key={service.slug} value={service.slug}>{service.title}</option>
              ))}
              <option value="other">Not sure / something else</option>
            </select>
            <FieldError id="consultation-topic-error" message={fieldError("consultationTopic")} />
          </div>

          <div className="mb-5 min-w-0">
            <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="consultation-description">
              Briefly describe what you need{draft.consultationTopic === "other" && <span aria-hidden="true" className="text-[#087BEE]"> *</span>}
              {draft.consultationTopic !== "other" && <span className="font-normal text-[#64748B]"> (optional)</span>}
            </label>
            <textarea
              aria-describedby={fieldError("consultationDescription") ? "consultation-description-error" : undefined}
              aria-invalid={Boolean(fieldError("consultationDescription"))}
              className={`${fieldClassName} min-h-20 resize-y leading-6`}
              maxLength={5000}
              name="consultationDescription"
              onChange={(event) => updateDraft("consultationDescription", event.currentTarget.value)}
              required={draft.consultationTopic === "other"}
              rows={2}
              value={draft.consultationDescription}
              id="consultation-description"
            />
            <FieldError id="consultation-description-error" message={fieldError("consultationDescription")} />
          </div>

          <fieldset
            aria-describedby={fieldError("meetingLength") ? "meetingLength-error" : undefined}
            className="mb-5 min-w-0 border-0 p-0"
            id="meeting-options"
          >
            <legend className="mb-2.5 text-sm font-semibold text-[#334155]">Duration</legend>
            <div className="grid grid-cols-2 gap-2">
              {meetingLengths.map((length) => (
                <label
                  className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-3 py-2 text-sm font-medium transition-[border-color,background-color,color] has-[:checked]:border-[#9CC7F4] has-[:checked]:bg-[#E8F2FF] has-[:checked]:text-[#1762AB] motion-reduce:transition-none ${
                    length === "60" ? "col-span-2" : ""
                  } ${draft.meetingLength === length ? "border-[#9CC7F4] bg-[#E8F2FF] text-[#1762AB]" : "border-[#DCE5F0] bg-white text-[#334155] hover:border-[#B9D6F4]"}`}
                  key={length}
                >
                  <input
                    aria-describedby={fieldError("meetingLength") ? "meetingLength-error" : undefined}
                    checked={draft.meetingLength === length}
                    className="sr-only"
                    name="meetingLength"
                    onChange={() => updateDraft("meetingLength", length)}
                    type="radio"
                    value={length}
                  />
                  {length} min
                </label>
              ))}
            </div>
            <FieldError id="meetingLength-error" message={fieldError("meetingLength")} />
          </fieldset>

          <div className="mb-4 grid gap-x-3 gap-y-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="booking-date">Preferred date</label>
              <input
                aria-describedby={fieldError("preferredDate") ? "preferredDate-error" : undefined}
                aria-invalid={Boolean(fieldError("preferredDate"))}
                className={fieldClassName}
                name="preferredDate"
                onChange={(event) => updateDraft("preferredDate", event.currentTarget.value)}
                required
                type="date"
                value={draft.preferredDate}
                id="booking-date"
              />
              <FieldError id="preferredDate-error" message={fieldError("preferredDate")} />
            </div>
            <div className="min-w-0">
              <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="booking-time">
                Time <span className="font-normal text-[#64748B]">(Nepal)</span>
              </label>
              <select
                aria-describedby={fieldError("preferredTime") ? "preferredTime-error" : undefined}
                aria-invalid={Boolean(fieldError("preferredTime"))}
                className={fieldClassName}
                name="preferredTime"
                onChange={(event) => updateDraft("preferredTime", event.currentTarget.value)}
                required
                value={draft.preferredTime}
                id="booking-time"
              >
                <option value="">Choose a time</option>
                {meetingTimes.map((time) => <option key={time} value={time}>{time}</option>)}
              </select>
              <FieldError id="preferredTime-error" message={fieldError("preferredTime")} />
            </div>
          </div>

          <div className="mb-4 grid gap-x-3 gap-y-4 sm:grid-cols-2">
            <TextInput id="booking-name" label="Name" name="name" value={draft.name} onChange={(value) => updateDraft("name", value)} error={fieldError("name")} required autoComplete="name" maxLength={120} />
            <TextInput id="booking-email" label="Email" name="email" type="email" value={draft.email} onChange={(value) => updateDraft("email", value)} error={fieldError("email")} required autoComplete="email" maxLength={254} />
            <div className="sm:col-span-2">
              <TextInput id="booking-phone" label="Phone" name="phone" type="tel" value={draft.phone} onChange={(value) => updateDraft("phone", value)} error={fieldError("phone")} autoComplete="tel" maxLength={40} />
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="contact-team">
              Who would you like to contact? <span aria-hidden="true" className="text-[#087BEE]">*</span>
            </label>
            <select
              aria-describedby={fieldError("team") ? "contact-team-error" : "contact-team-hint"}
              aria-invalid={Boolean(fieldError("team"))}
              className={fieldClassName}
              name="team"
              onChange={(event) => updateDraft("team", event.currentTarget.value as ContactTeamId)}
              required
              value={draft.team}
              id="contact-team"
            >
              {contactTeams.map((team) => <option key={team.id} value={team.id}>{team.label}</option>)}
            </select>
            <p className="mb-0 mt-1.5 min-h-5 text-sm leading-5 text-[#64748B]" id="contact-team-hint">
              {selectedTeam.hint}
            </p>
            <FieldError id="contact-team-error" message={fieldError("team")} />
          </div>

          {draft.team === "sales" && (
            <div className="mb-4 grid gap-x-3 gap-y-4 sm:grid-cols-2">
              <TextInput id="contact-company" label="Company" name="company" value={draft.company} onChange={(value) => updateDraft("company", value)} maxLength={120} />
              <div className="min-w-0">
                <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="contact-service">
                  Service <span aria-hidden="true" className="text-[#087BEE]">*</span>
                </label>
                <select
                  aria-describedby={fieldError("service") ? "contact-service-error" : undefined}
                  aria-invalid={Boolean(fieldError("service"))}
                  className={fieldClassName}
                  name="service"
                  onChange={(event) => updateDraft("service", event.currentTarget.value)}
                  required
                  value={draft.service}
                  id="contact-service"
                >
                  <option value="">Choose a service</option>
                  {serviceOptions.map((service) => <option key={service.slug} value={service.slug}>{service.title}</option>)}
                </select>
                <FieldError id="contact-service-error" message={fieldError("service")} />
              </div>
            </div>
          )}

          {draft.team === "support" && (
            <div className="mb-4">
              <TextInput id="contact-product" label="Product or service" name="productOrService" value={draft.productOrService} onChange={(value) => updateDraft("productOrService", value)} error={fieldError("productOrService")} required />
            </div>
          )}
          {draft.team === "hr" && (
            <div className="mb-4">
              <TextInput id="contact-role" label="Role of interest" name="role" value={draft.role} onChange={(value) => updateDraft("role", value)} error={fieldError("role")} required />
            </div>
          )}
          {draft.team === "general" && (
            <div className="mb-4">
              <TextInput id="contact-subject" label="Subject" name="subject" value={draft.subject} onChange={(value) => updateDraft("subject", value)} error={fieldError("subject")} required />
            </div>
          )}

          <div className="mb-4 grid gap-x-3 gap-y-4 sm:grid-cols-2">
            <TextInput id="contact-name" label="Name" name="name" value={draft.name} onChange={(value) => updateDraft("name", value)} error={fieldError("name")} required autoComplete="name" maxLength={120} />
            <TextInput id="contact-email" label="Email" name="email" type="email" value={draft.email} onChange={(value) => updateDraft("email", value)} error={fieldError("email")} required autoComplete="email" maxLength={254} />
            <div className="sm:col-span-2">
              <TextInput id="contact-phone" label="Phone" name="phone" type="tel" value={draft.phone} onChange={(value) => updateDraft("phone", value)} error={fieldError("phone")} autoComplete="tel" maxLength={40} />
            </div>
            <div className="sm:col-span-2">
              <TextArea id="contact-message" label="Message" name="message" value={draft.message} onChange={(value) => updateDraft("message", value)} error={fieldError("message")} required />
            </div>
          </div>
        </>
      )}

      {showStatus && (
        <p
          aria-live="polite"
          className={`mb-0 mt-4 rounded-xl border px-4 py-3 text-sm leading-6 ${
            state.status === "success"
              ? "border-[#B7E4D0] bg-[#F0FBF5] text-[#176B45]"
              : "border-[#F2C6C2] bg-[#FFF7F6] text-[#8F241C]"
          }`}
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      )}

      <button
        className="mt-4 inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[#087BEE] px-5 text-base font-semibold text-white transition-[background-color,transform] hover:-translate-y-px hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
        disabled={pending}
        type="submit"
      >
        {pending ? "Sending…" : intent === "booking" ? "Request booking" : "Send message"}
      </button>
      {intent === "booking" && (
        <p className="mb-0 mt-3 text-center text-sm leading-5 text-[#64748B]">
          We&apos;ll confirm your time by email. Your slot isn&apos;t reserved yet.
        </p>
      )}
      </form>
    </div>
  );
}
