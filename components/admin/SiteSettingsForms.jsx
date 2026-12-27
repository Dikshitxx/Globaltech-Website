"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Send } from "lucide-react";
import { request } from "./client";
import {
  SMTP_ENCRYPTIONS,
  contactSettingsSchema,
  mapEmbedSrc,
  recaptchaSettingsSchema,
  smtpSettingsSchema,
  zodErrors,
} from "@/lib/site-settings.shared";
import { Field, SecretInput } from "./StaffForms";
import { toast } from "./toast";

/** Form state with local validation that mirrors the API, field errors and toasts. */
function useSettingsForm(initial, schema) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState("");
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const err = (key) => errors[key];
  const bind = (key, extra = {}) => ({
    name: key,
    value: form[key] ?? "",
    "aria-invalid": Boolean(errors[key]?.length),
    "aria-describedby": errors[key]?.length ? `err-${key}` : undefined,
    onChange: (e) => set(key, e.target.value),
    ...extra,
  });
  function checked(value = form) {
    const result = schema.safeParse(value);
    if (result.success) {
      setErrors({});
      return result.data;
    }
    setErrors(zodErrors(result.error));
    toast.error("Check the highlighted fields.");
    return null;
  }
  async function run(kind, fn) {
    setBusy(kind);
    try {
      return await fn();
    } catch (e) {
      setErrors(e.errors || {});
      toast.error(e.message);
      return null;
    } finally {
      setBusy("");
    }
  }
  return { form, setForm, set, err, bind, checked, run, busy };
}

const Check = ({ label, checked, onChange, hint }) => (
  <label className="ops-check">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span>
      {label}
      {hint && <small>{hint}</small>}
    </span>
  </label>
);

function SaveBar({ canEdit, busy, children }) {
  if (!canEdit) return null;
  return (
    <div className="ops-save">
      {children}
      <button className="ops-btn ops-primary" disabled={Boolean(busy)}>
        <Save size={16} aria-hidden /> {busy === "save" ? "Saving…" : "Save settings"}
      </button>
    </div>
  );
}

/* ---------- Contact details ---------- */
export function ContactSettingsForm({ initial, canEdit }) {
  const router = useRouter();
  const { form, setForm, set, err, bind, checked, run, busy } = useSettingsForm(initial, contactSettingsSchema);
  async function save(e) {
    e.preventDefault();
    const data = checked();
    if (!data) return;
    const saved = await run("save", () => request("admin/settings/contact", "PUT", data));
    if (saved) {
      setForm(saved.settings);
      toast.success("Contact details saved. The Contact Us page shows them now.");
      router.refresh();
    }
  }
  return (
    <form className="ops-form" onSubmit={save} noValidate>
      <fieldset disabled={!canEdit || Boolean(busy)} className="ops-invoice-stack">
        <section className="ops-card">
          <p className="ops-label">Shown on the Contact Us page</p>
          <div className="ops-grid">
            <Field label="Email" name="email" error={err("email")}>
              <input {...bind("email")} type="email" maxLength={254} autoComplete="off" placeholder="hello@example.com" />
            </Field>
            <Field label="Phone" name="phone" error={err("phone")}>
              <input {...bind("phone")} maxLength={40} autoComplete="off" placeholder="+977 98…" />
            </Field>
            <Field label="WhatsApp" name="whatsapp" error={err("whatsapp")} hint="Number with country code; shown as a chat link.">
              <input {...bind("whatsapp")} maxLength={40} autoComplete="off" />
            </Field>
            <Field label="Opening hours" name="hours" error={err("hours")} hint="E.g. Sun–Fri, 10:00–18:00">
              <input {...bind("hours")} maxLength={200} />
            </Field>
            <Field label="Address" name="address" wide error={err("address")}>
              <textarea {...bind("address")} rows={3} maxLength={300} />
            </Field>
            <Field label="Map link" name="mapUrl" wide error={err("mapUrl")} hint="A Google Maps share link (https://…).">
              <input {...bind("mapUrl")} type="url" maxLength={300} placeholder="https://" />
            </Field>
            <Field
              label="Map on the Contact page"
              name="mapEmbed"
              wide
              error={err("mapEmbed")}
              hint="In Google Maps, open your place › Share › Embed a map › Copy HTML, and paste it here. Leave empty for no map."
            >
              <textarea {...bind("mapEmbed")} rows={3} maxLength={4000} placeholder='<iframe src="https://www.google.com/maps/embed?pb=…"></iframe>' />
            </Field>
            {mapEmbedSrc(form.mapEmbed) ? (
              <div className="ops-map-preview ops-wide">
                <iframe src={mapEmbedSrc(form.mapEmbed)} title="Map preview" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
              </div>
            ) : null}
          </div>
        </section>
        <section className="ops-card">
          <p className="ops-label">Social links</p>
          <div className="ops-grid">
            {[
              ["instagram", "Instagram"],
              ["facebook", "Facebook"],
              ["tiktok", "TikTok"],
              ["youtube", "YouTube"],
            ].map(([key, label]) => (
              <Field key={key} label={label} name={key} error={err(key)}>
                <input {...bind(key)} type="url" maxLength={300} placeholder="https://" />
              </Field>
            ))}
          </div>
        </section>
        <section className="ops-card">
          <p className="ops-label">Contact form</p>
          <div className="ops-grid">
            <Check label="Accept messages through the Contact Us form" checked={form.formEnabled} onChange={(v) => set("formEnabled", v)} />
            <Check
              label="Email the sender a “we received your message” note"
              checked={form.autoReply}
              onChange={(v) => set("autoReply", v)}
            />
            <Field
              label="Notify this address about new messages"
              name="notifyEmail"
              wide
              error={err("notifyEmail")}
              hint="Leave empty to keep messages only in Admin › Messages. Emails are sent by the mail worker."
            >
              <input {...bind("notifyEmail")} type="email" maxLength={254} autoComplete="off" />
            </Field>
          </div>
        </section>
      </fieldset>
      <SaveBar canEdit={canEdit} busy={busy} />
    </form>
  );
}

/* ---------- Email (SMTP) ---------- */
export function SmtpSettingsForm({ initial, canEdit, envSummary, testTo }) {
  const router = useRouter();
  const blank = { ...initial, password: "", clearPassword: false };
  const { form, setForm, set, err, bind, checked, run, busy } = useSettingsForm(blank, smtpSettingsSchema);
  const [to, setTo] = useState(testTo || "");
  const [stored, setStored] = useState({ hasPassword: initial.hasPassword, passwordUnreadable: initial.passwordUnreadable });

  async function save(e) {
    e.preventDefault();
    const data = checked();
    if (!data) return;
    const saved = await run("save", () => request("admin/settings/smtp", "PUT", data));
    if (saved) {
      setForm({ ...saved.settings, password: "", clearPassword: false });
      setStored({ hasPassword: saved.settings.hasPassword, passwordUnreadable: saved.settings.passwordUnreadable });
      toast.success(saved.settings.enabled ? "Email settings saved. New emails use this server." : "Saved. Emails use the server's default settings.");
      router.refresh();
    }
  }
  async function test() {
    const data = checked();
    if (!data) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to.trim())) {
      toast.error("Enter the address to send the test email to.");
      return;
    }
    const sent = await run("test", () => request("admin/settings/smtp/test", "POST", { to: to.trim(), settings: data }));
    if (sent) toast.success(`Test email sent to ${to.trim()} via ${sent.host} (${sent.via}).`);
  }

  return (
    <form className="ops-form" onSubmit={save} noValidate>
      <fieldset disabled={!canEdit || Boolean(busy)} className="ops-invoice-stack">
        <section className="ops-card">
          <p className="ops-label">Outgoing mail server</p>
          <p className="ops-help">
            Used for verification codes, contact notifications and replies. While this is off, emails use the server
            defaults ({envSummary}).
          </p>
          <div className="ops-grid">
            <Check label="Use these SMTP settings" checked={form.enabled} onChange={(v) => set("enabled", v)} />
            <span />
            <Field label="SMTP host" name="host" error={err("host")}>
              <input {...bind("host")} maxLength={190} autoComplete="off" placeholder="smtp.example.com" />
            </Field>
            <Field label="Port" name="port" error={err("port")} hint="587 for TLS, 465 for SSL, 25 or 1025 for none.">
              <input {...bind("port")} inputMode="numeric" maxLength={5} />
            </Field>
            <Field label="Encryption" name="encryption" error={err("encryption")}>
              <select {...bind("encryption")}>
                {SMTP_ENCRYPTIONS.map((v) => (
                  <option key={v} value={v}>
                    {v === "none" ? "None" : v.toUpperCase()}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Username" name="username" error={err("username")}>
              <input {...bind("username")} maxLength={190} autoComplete="off" />
            </Field>
            <Field
              label="Password"
              name="password"
              wide
              error={err("password")}
              hint={
                stored.passwordUnreadable
                  ? "The saved password can't be read (the server key changed). Enter it again."
                  : stored.hasPassword
                    ? "A password is saved and never shown. Leave empty to keep it."
                    : "No password saved."
              }
            >
              <SecretInput
                {...bind("password")}
                label="SMTP password"
                maxLength={500}
                autoComplete="new-password"
                placeholder={stored.hasPassword ? "•••••••• (saved)" : ""}
                disabled={form.clearPassword}
              />
            </Field>
            {stored.hasPassword && (
              <Check label="Remove the saved password" checked={form.clearPassword} onChange={(v) => set("clearPassword", v)} />
            )}
          </div>
        </section>
        <section className="ops-card">
          <p className="ops-label">Sender</p>
          <div className="ops-grid">
            <Field label="Sender name" name="fromName" error={err("fromName")}>
              <input {...bind("fromName")} maxLength={80} />
            </Field>
            <Field label="Sender email" name="fromEmail" error={err("fromEmail")}>
              <input {...bind("fromEmail")} type="email" maxLength={254} autoComplete="off" />
            </Field>
          </div>
        </section>
      </fieldset>
      {canEdit && (
        <section className="ops-card ops-smtp-test">
          <p className="ops-label">Send a test email</p>
          <p className="ops-help">Sends with the values above, saved or not, so you can check them before saving.</p>
          <div className="ops-inline-form">
            <label>
              <span className="ops-sr">Send the test to</span>
              <input type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="you@example.com" maxLength={254} disabled={Boolean(busy)} />
            </label>
            <button type="button" className="ops-btn" disabled={Boolean(busy)} onClick={test}>
              <Send size={15} aria-hidden /> {busy === "test" ? "Sending…" : "Send test email"}
            </button>
          </div>
          {err("to") && <small className="ops-error">{err("to").join(" ")}</small>}
        </section>
      )}
      <SaveBar canEdit={canEdit} busy={busy} />
    </form>
  );
}

/* ---------- reCAPTCHA ---------- */
export function RecaptchaSettingsForm({ initial, canEdit }) {
  const router = useRouter();
  const { form, setForm, set, err, bind, checked, run, busy } = useSettingsForm({ ...initial, secretKey: "" }, recaptchaSettingsSchema);
  const [stored, setStored] = useState({ hasSecret: initial.hasSecret, secretUnreadable: initial.secretUnreadable });
  async function save(e) {
    e.preventDefault();
    const data = checked();
    if (!data) return;
    const saved = await run("save", () => request("admin/settings/recaptcha", "PUT", data));
    if (saved) {
      setForm({ ...saved.settings, secretKey: "" });
      setStored({ hasSecret: saved.settings.hasSecret, secretUnreadable: saved.settings.secretUnreadable });
      toast.success(saved.settings.captchaEnabled ? "reCAPTCHA is on for testimonial submissions." : "Security settings saved.");
      router.refresh();
    }
  }
  return (
    <form className="ops-form" onSubmit={save} noValidate>
      <fieldset disabled={!canEdit || Boolean(busy)} className="ops-invoice-stack">
        <section className="ops-card">
          <p className="ops-label">Google reCAPTCHA</p>
          <p className="ops-help">
            Create keys at google.com/recaptcha/admin for this site&apos;s domain. Tokens are verified on the server; the secret key is
            stored encrypted and never shown again.
          </p>
          <div className="ops-grid">
            <Check label="Enable reCAPTCHA" checked={form.captchaEnabled} onChange={(v) => set("captchaEnabled", v)} />
            <Field label="Version" name="version" error={err("version")}>
              <select {...bind("version")}>
                <option value="v2">v2 – “I&apos;m not a robot” checkbox</option>
                <option value="v3">v3 – invisible, score based</option>
              </select>
            </Field>
            <Field label="Site key" name="siteKey" error={err("siteKey")} hint="Public: sent to the browser.">
              <input {...bind("siteKey")} maxLength={120} autoComplete="off" spellCheck={false} />
            </Field>
            <Field
              label="Secret key"
              name="secretKey"
              error={err("secretKey")}
              hint={
                stored.secretUnreadable
                  ? "The saved secret can't be read (the server key changed). Enter it again."
                  : stored.hasSecret
                    ? "A secret key is saved and never shown. Leave empty to keep it."
                    : "Required to turn reCAPTCHA on."
              }
            >
              <SecretInput {...bind("secretKey")} label="secret key" maxLength={120} autoComplete="new-password" placeholder={stored.hasSecret ? "•••••••• (saved)" : ""} />
            </Field>
            {form.version === "v3" && (
              <Field label="Minimum score" name="minScore" error={err("minScore")} hint="0.1 (lenient) – 0.9 (strict). 0.5 is Google's default.">
                <input {...bind("minScore")} type="number" min={0.1} max={0.9} step={0.1} />
              </Field>
            )}
          </div>
        </section>
        <section className="ops-card">
          <p className="ops-label">Testimonial submission protection</p>
          <div className="ops-grid">
            <Check label="Honeypot" checked={form.honeypotEnabled} onChange={(v) => set("honeypotEnabled", v)} hint="Reject submissions that fill the hidden website field." />
            <Check label="Rate limiting" checked={form.rateLimitEnabled} onChange={(v) => set("rateLimitEnabled", v)} hint="Limit each address to five submissions per fifteen minutes." />
            <Check label="Admin email notifications" checked={form.emailNotificationsEnabled} onChange={(v) => set("emailNotificationsEnabled", v)} hint="Email the configured contact notification address when a review is submitted." />
          </div>
        </section>
      </fieldset>
      <SaveBar canEdit={canEdit} busy={busy} />
    </form>
  );
}

