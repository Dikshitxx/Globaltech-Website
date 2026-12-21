"use client";

import { useActionState, useState, type FormEvent } from "react";
import { sendDemoRequest, type DemoFieldName, type DemoFormState, type DemoFormValues } from "@/app/request-demo/actions";
import { products, type ProductSlug } from "@/data/products";

const initialState: DemoFormState = {
  status: "idle",
  message: "",
  fieldErrors: {},
  values: { products: [], name: "", email: "", phone: "", company: "", preferredTime: "", note: "" },
};

const emptyDemoValues: DemoFormValues = {
  products: [],
  name: "",
  email: "",
  phone: "",
  company: "",
  preferredTime: "",
  note: "",
};

const inputClassName =
  "min-h-12 w-full rounded-xl border border-[#D5E0EB] bg-white px-3.5 text-base text-[#111827] outline-none transition-[border-color,box-shadow] placeholder:text-[#94A3B8] focus:border-[#087BEE] focus:ring-4 focus:ring-[#087BEE]/10 aria-[invalid=true]:border-[#C8463D] aria-[invalid=true]:focus:ring-[#C8463D]/10";

function ProductIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.6]" viewBox="0 0 24 24">
      <rect height="15" rx="2" width="16" x="4" y="4.5" />
      <path d="M8 8h8M8 12h3m2.5 0H16M8 16h8" />
    </svg>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p className="mb-0 mt-1.5 text-sm leading-5 text-[#A52A24]" id={id}>{message}</p>;
}

function TextField({
  id,
  label,
  name,
  value,
  onChange,
  required,
  error,
  type = "text",
  autoComplete,
}: {
  id: string;
  label: string;
  name: keyof DemoFormValues;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
  type?: "text" | "email" | "tel" | "datetime-local";
  autoComplete?: string;
}) {
  const errorId = `${id}-error`;
  return (
    <div className="min-w-0">
      <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor={id}>
        {label}{required && <span aria-hidden="true" className="ml-1 text-[#087BEE]">*</span>}
      </label>
      <input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        autoComplete={autoComplete}
        className={inputClassName}
        id={id}
        maxLength={type === "email" ? 254 : type === "tel" ? 40 : 160}
        name={name}
        onChange={(event) => onChange(event.currentTarget.value)}
        required={required}
        type={type}
        value={value}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

function validate(values: DemoFormValues) {
  const errors: Partial<Record<DemoFieldName, string>> = {};
  if (values.products.length === 0) errors.products = "Choose at least one product.";
  if (values.name.trim().length < 2) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (values.phone && !/^[+0-9().\-\s]{7,40}$/.test(values.phone.trim())) {
    errors.phone = "Enter a valid phone number, or leave this blank.";
  }
  return errors;
}

export default function RequestDemoForm() {
  const [state, formAction, pending] = useActionState(sendDemoRequest, initialState);
  const [draft, setDraft] = useState<DemoFormValues>(emptyDemoValues);
  const [clientErrors, setClientErrors] = useState<Partial<Record<DemoFieldName, string>>>({});
  const [submitted, setSubmitted] = useState(false);

  const update = <Key extends keyof DemoFormValues>(key: Key, value: DemoFormValues[Key]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (key === "products" || key === "name" || key === "email" || key === "phone") {
      setClientErrors((current) => ({ ...current, [key]: undefined }));
    }
  };

  const toggleProduct = (slug: ProductSlug) => {
    const selected = draft.products.includes(slug);
    update("products", selected ? draft.products.filter((item) => item !== slug) : [...draft.products, slug]);
  };

  const fieldError = (name: DemoFieldName) => clientErrors[name] ?? state.fieldErrors[name];
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    setSubmitted(true);
    const errors = validate(draft);
    setClientErrors(errors);
    if (Object.keys(errors).length > 0) event.preventDefault();
  };

  return (
    <form action={formAction} className="space-y-10" noValidate onSubmit={handleSubmit}>
      <section aria-labelledby="choose-products-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="mb-1 text-xl font-semibold tracking-[-0.03em] text-[#111827]" id="choose-products-heading">Choose products</h2>
            <p className="m-0 text-sm leading-6 text-[#64748B]">Select one or more products you&apos;d like to see.</p>
          </div>
          {draft.products.length > 0 && (
            <p className="m-0 text-sm font-medium text-[#52647D]" aria-live="polite">
              {draft.products.length} selected
            </p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const selected = draft.products.includes(product.slug);
            return (
              <label
                className={`group relative flex min-h-[112px] cursor-pointer gap-3 rounded-2xl border p-4 transition-[border-color,background-color,box-shadow] motion-reduce:transition-none ${
                  selected
                    ? "border-[#087BEE] bg-[#F3F8FE] shadow-[0_0_0_1px_#087BEE]"
                    : "border-[#DCE7F3] bg-white hover:border-[#AFCBED] hover:bg-[#FBFDFF]"
                }`}
                key={product.slug}
              >
                <input
                  checked={selected}
                  className="peer sr-only"
                  name="products"
                  onChange={() => toggleProduct(product.slug)}
                  type="checkbox"
                  value={product.slug}
                />
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${selected ? "bg-[#E1F0FF] text-[#087BEE]" : "bg-[#F2F6FA] text-[#52647D]"}`}>
                  <ProductIcon />
                </span>
                <span className="min-w-0 flex-1 pr-6">
                  <span className="block text-sm font-semibold leading-5 text-[#172033]">{product.name}</span>
                  <span className="mt-1 block text-sm leading-5 text-[#64748B]">{product.description}</span>
                </span>
                <span aria-hidden="true" className={`absolute right-4 top-4 grid h-5 w-5 place-items-center rounded-full border text-xs font-bold ${selected ? "border-[#087BEE] bg-[#087BEE] text-white" : "border-[#CBD5E1] bg-white text-transparent"}`}>
                  ✓
                </span>
                <span className="pointer-events-none absolute inset-0 rounded-2xl ring-[#087BEE] peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2" />
              </label>
            );
          })}
        </div>
        <FieldError id="demo-products-error" message={fieldError("products")} />
      </section>

      <section aria-labelledby="your-details-heading" className="rounded-[24px] border border-[#DCE7F3] bg-white p-5 shadow-[0_14px_44px_rgba(15,39,70,0.06)] sm:p-7 lg:p-8">
        <div className="mb-6">
          <h2 className="mb-1 text-xl font-semibold tracking-[-0.03em] text-[#111827]" id="your-details-heading">Your details</h2>
          <p className="m-0 text-sm leading-6 text-[#64748B]">Share a few details so we can arrange the right demonstration.</p>
        </div>

        <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
          <label htmlFor="demo-website">Leave this field empty</label>
          <input autoComplete="off" id="demo-website" name="website" tabIndex={-1} type="text" />
        </div>

        <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <TextField id="demo-name" label="Name" name="name" value={draft.name} onChange={(value) => update("name", value)} error={fieldError("name")} required autoComplete="name" />
          <TextField id="demo-email" label="Work email" name="email" type="email" value={draft.email} onChange={(value) => update("email", value)} error={fieldError("email")} required autoComplete="email" />
          <TextField id="demo-phone" label="Phone (optional)" name="phone" type="tel" value={draft.phone} onChange={(value) => update("phone", value)} error={fieldError("phone")} autoComplete="tel" />
          <TextField id="demo-company" label="Company (optional)" name="company" value={draft.company} onChange={(value) => update("company", value)} autoComplete="organization" />
          <div className="sm:col-span-2">
            <TextField id="demo-preferred-time" label="Preferred time (optional)" name="preferredTime" type="datetime-local" value={draft.preferredTime} onChange={(value) => update("preferredTime", value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-[#334155]" htmlFor="demo-note">Note (optional)</label>
            <textarea
              className={`${inputClassName} min-h-28 resize-y py-3`}
              id="demo-note"
              maxLength={3000}
              name="note"
              onChange={(event) => update("note", event.currentTarget.value)}
              placeholder="Anything you&apos;d like us to know?"
              value={draft.note}
            />
          </div>
        </div>

        <div className="mt-7 rounded-2xl border border-[#E3EAF1] bg-[#F8FAFC] p-4">
          <h3 className="mb-2 text-sm font-semibold text-[#334155]">Products in your request</h3>
          {draft.products.length > 0 ? (
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {draft.products.map((slug) => {
                const product = products.find((item) => item.slug === slug);
                if (!product) return null;
                return (
                  <li key={slug}>
                    <button
                      aria-label={`Remove ${product.name}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#C9DDF5] bg-white px-3 text-sm font-medium text-[#184C82] transition-colors hover:bg-[#EEF5FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]"
                      onClick={() => toggleProduct(slug)}
                      type="button"
                    >
                      {product.name}<span aria-hidden="true" className="text-base">×</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mb-0 text-sm leading-6 text-[#64748B]">Select a product above to add it to your request.</p>
          )}
          <FieldError id="demo-products-summary-error" message={fieldError("products")} />
        </div>

        {submitted && state.status === "error" && state.message && (
          <p aria-live="polite" className="mb-0 mt-4 rounded-xl border border-[#F2C6C2] bg-[#FFF7F6] px-4 py-3 text-sm leading-6 text-[#8F241C]" role="alert">
            {state.message}
          </p>
        )}
        {state.status === "success" && (
          <p aria-live="polite" className="mb-0 mt-4 rounded-xl border border-[#B7E4D0] bg-[#F0FBF5] px-4 py-3 text-sm leading-6 text-[#176B45]" role="status">
            {state.message}
          </p>
        )}

        <button
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#087BEE] px-5 text-base font-semibold text-white transition-[background-color,transform] hover:-translate-y-px hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
          disabled={pending}
          type="submit"
        >
          {pending ? "Sending request…" : "Request a demo"}
          {!pending && <svg aria-hidden="true" className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]" viewBox="0 0 16 16"><path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" /></svg>}
        </button>
        <p className="mb-0 mt-3 text-center text-sm leading-6 text-[#64748B]">The GlobalTech team will review your request and confirm by email.</p>
      </section>
    </form>
  );
}
