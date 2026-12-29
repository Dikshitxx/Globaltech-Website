"use client";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound, Save, ShieldCheck, Trash2, Upload, UserPlus } from "lucide-react";
import { getCountries, getCountryCallingCode } from "libphonenumber-js/max";
import { request } from "./client";
import { toast } from "./toast";
import { formValidation, passwordRules } from "@/lib/validation/formValidation";
import { binaryRequest } from "./binary";
import Avatar from "./Avatar";

const dialCodes = [...new Set(getCountries().map((iso) => `+${getCountryCallingCode(iso)}`))].sort(
  (a, b) => Number(a.slice(1)) - Number(b.slice(1)),
);

/** Field with label, error list and hint, styled by the admin theme. */
export function Field({ label, name, error, hint, wide, children }) {
  return (
    <label className={wide ? "ops-wide" : ""}>
      {label}
      {children}
      {hint && <small>{hint}</small>}
      {error?.length > 0 && (
        <small className="ops-error" id={`err-${name}`} role="alert">
          {[].concat(error).join(" ")}
        </small>
      )}
    </label>
  );
}
function useFormState(initial) {
  const [form, setForm] = useState(initial),
    [errors, setErrors] = useState({}),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const bind = (key, extra = {}) => ({
    name: key,
    value: form[key] ?? "",
    "aria-invalid": Boolean(errors[key]?.length),
    "aria-describedby": errors[key]?.length ? `err-${key}` : undefined,
    onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })),
    ...extra,
  });
  async function run(fn) {
    setBusy(true);
    setMessage("");
    try {
      return await fn();
    } catch (e) {
      setErrors(e.errors || {});
      setMessage(e.message);
      toast.error(e.message);
      return null;
    } finally {
      setBusy(false);
    }
  }
  return { form, setForm, errors, setErrors, busy, message, setMessage, bind, run };
}

export function PhoneInputs({ bind, errors }) {
  return (
    <>
      <Field label="Country code" name="countryCode" error={errors.countryCode}>
        <select {...bind("countryCode")}>
          {dialCodes.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Phone number" name="number" error={errors.number}>
        <input {...bind("number")} inputMode="tel" autoComplete="tel-national" />
      </Field>
    </>
  );
}

/** Upload with the shared admin image pipeline; the URL is saved by the surrounding form. */
export function AvatarField({ value, onChange, name, editing }) {
  const input = useRef(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function choose(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      if (!/^image\/(jpeg|png|webp|avif|gif)$/.test(file.type)) throw new Error("Choose a JPEG, PNG, WebP, AVIF or GIF image.");
      if (file.size > 8388608) throw new Error("Choose an image under 8 MB.");
      const res = await binaryRequest(`/api/v1/admin/images/staff?mode=${editing ? "edit" : "create"}`, { method: "POST", body: file, headers: { "Content-Type": file.type } });
      onChange((await res.json()).url);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="ops-photo ops-wide">
      <Avatar user={{ ...name, avatarUrl: value }} size={72} />
      <div className="ops-actions">
        <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp,image/avif,image/gif" onChange={choose} />
        <button type="button" className="ops-btn" disabled={busy} onClick={() => input.current?.click()}>
          <Upload size={15} aria-hidden /> {busy ? "Uploading…" : value ? "Replace photo" : "Upload photo"}
        </button>
        {value && (
          <button type="button" className="ops-btn" disabled={busy} onClick={() => onChange(null)}>
            <Trash2 size={15} aria-hidden /> Remove
          </button>
        )}
      </div>
      <small>Optional. JPEG, PNG, WebP, AVIF or GIF up to 8 MB; initials are shown without a photo.</small>
      {error && <small className="ops-error" role="alert">{error}</small>}
    </div>
  );
}

/** A password or secret input with an eye button to show or hide what was typed. It starts hidden and
 * hides again when the field is disabled. @param {{label:string}&object} props Input props plus the label used in
 * the button's name ("Show <label>"), written as it should read mid-sentence. */
export function SecretInput({ label, disabled, ...input }) {
  const [show, setShow] = useState(false);
  const visible = show && !disabled;
  return (
    <span className="ops-password">
      <input {...input} disabled={disabled} type={visible ? "text" : "password"} spellCheck={false} autoCapitalize="off" />
      <button type="button" className="ops-iconbtn" disabled={disabled} aria-label={visible ? `Hide ${label}` : `Show ${label}`} aria-pressed={visible} onClick={() => setShow((v) => !v)}>
        {visible ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
      </button>
    </span>
  );
}
function PasswordInput({ bind, name, label, error, autoComplete, hint }) {
  return (
    <Field label={label} name={name} error={error} hint={hint}>
      <SecretInput {...bind(name)} label={label.toLowerCase()} autoComplete={autoComplete} maxLength={64} />
    </Field>
  );
}
function PasswordChecklist({ value }) {
  return (
    <ul className="ops-rules" aria-label="Password requirements">
      {passwordRules.map((r) => (
        <li key={r.message} data-ok={r.test(value || "") || undefined}>
          {r.message.replace("Password needs ", "").replace("Password cannot exceed", "At most")}
        </li>
      ))}
    </ul>
  );
}
const Status = ({ message, ok }) =>
  message ? (
    <p className="ops-notice" role={ok ? "status" : "alert"}>
      {message}
    </p>
  ) : null;

/* ───────── Staff create / edit ───────── */
export function StaffForm({ staff }) {
  const router = useRouter();
  const editing = Boolean(staff);
  const s = useFormState(
    staff
      ? { firstName: staff.firstName, lastName: staff.lastName, email: staff.email, countryCode: staff.countryCode, number: staff.number, avatarUrl: staff.avatarUrl }
      : { firstName: "", lastName: "", email: "", countryCode: "+977", number: "", avatarUrl: null, password: "", confirmPassword: "", active: "1" },
  );
  async function submit(e) {
    e.preventDefault();
    const body = editing
      ? { firstName: s.form.firstName, lastName: s.form.lastName, email: s.form.email, countryCode: s.form.countryCode, number: s.form.number, avatarUrl: s.form.avatarUrl }
      : { ...s.form, active: s.form.active === "1" };
    const check = (editing ? formValidation.profile : formValidation.register).validate(body);
    if (!check.valid) {
      s.setErrors(check.errors);
      s.setMessage("Check the highlighted fields.");
      toast.error("Check the highlighted fields.");
      return;
    }
    s.setErrors({});
    const r = await s.run(() => request(editing ? `admin/staff/${staff.id}` : "admin/staff", editing ? "PATCH" : "POST", body));
    if (!r) return;
    toast.success(editing ? "Staff details saved." : `Staff account created for ${r.user.firstName}. Assign a role to give access.`);
    if (editing) router.refresh();
    else router.push(`/admin/staff/${r.user.id}`);
  }
  return (
    <form className="ops-card ops-form" onSubmit={submit} noValidate>
      <p className="ops-label">{editing ? "Staff / details" : "Staff / new account"}</p>
      <Status message={s.message} />
      <fieldset disabled={s.busy} className="ops-grid">
        <AvatarField value={s.form.avatarUrl} name={s.form} editing={editing} onChange={(avatarUrl) => s.setForm((f) => ({ ...f, avatarUrl }))} />
        <Field label="First name" name="firstName" error={s.errors.firstName}>
          <input {...s.bind("firstName")} autoComplete="off" maxLength={60} />
        </Field>
        <Field label="Last name" name="lastName" error={s.errors.lastName}>
          <input {...s.bind("lastName")} autoComplete="off" maxLength={60} />
        </Field>
        <Field label="Email" name="email" error={s.errors.email} hint="Used to sign in. Must be unique.">
          <input {...s.bind("email")} type="email" autoComplete="off" maxLength={191} />
        </Field>
        <PhoneInputs bind={s.bind} errors={s.errors} />
        {!editing && (
          <>
            <PasswordInput bind={s.bind} name="password" label="Password" error={s.errors.password} autoComplete="new-password" />
            <PasswordInput bind={s.bind} name="confirmPassword" label="Confirm password" error={s.errors.confirmPassword} autoComplete="new-password" />
            <div className="ops-wide">
              <PasswordChecklist value={s.form.password} />
            </div>
            <Field label="Status" name="active" hint="Inactive staff can't sign in.">
              <select {...s.bind("active")}>
                <option value="1">Active</option>
                <option value="0">Inactive</option>
              </select>
            </Field>
            <p className="ops-help ops-wide">
              New staff have no admin permissions until a role is assigned on the Role assignment page.
            </p>
          </>
        )}
      </fieldset>
      <div className="ops-save">
        <button className="ops-btn ops-primary" disabled={s.busy}>
          {editing ? <Save size={16} aria-hidden /> : <UserPlus size={16} aria-hidden />}
          {s.busy ? "Saving…" : editing ? "Save details" : "Create staff account"}
        </button>
      </div>
    </form>
  );
}

/** Activate / deactivate with confirmation. */
export function StaffStatusButton({ staff, disabledReason }) {
  const router = useRouter(),
    [confirm, setConfirm] = useState(false),
    [busy, setBusy] = useState(false);
  const next = !staff.staffActive;
  async function apply() {
    setBusy(true);
    try {
      await request(`admin/staff/${staff.id}/status`, "PUT", { active: next });
      toast.success(next ? `${staff.firstName} can sign in again.` : `${staff.firstName} was deactivated and signed out everywhere.`);
      setConfirm(false);
      router.refresh();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (disabledReason) return <span className="ops-muted" title={disabledReason}>{disabledReason}</span>;
  if (!confirm)
    return (
      <button type="button" className={`ops-btn${next ? "" : " ops-danger"}`} onClick={() => setConfirm(true)} aria-label={`${next ? "Activate" : "Deactivate"} ${staff.firstName} ${staff.lastName}`}>
        {next ? "Activate" : "Deactivate"}
      </button>
    );
  return (
    <span className="ops-confirm" role="group" aria-label="Confirm status change">
      <span>{next ? "Activate?" : "Deactivate and sign out?"}</span>
      <button type="button" className={`ops-btn${next ? " ops-primary" : " ops-danger"}`} disabled={busy} onClick={apply}>
        {busy ? "Saving…" : "Yes"}
      </button>
      <button type="button" className="ops-btn" disabled={busy} onClick={() => setConfirm(false)}>
        No
      </button>
    </span>
  );
}

export function SuperAdminButton({ staff }) {
  const router = useRouter(),
    [confirm, setConfirm] = useState(false),
    [busy, setBusy] = useState(false);
  const next = !staff.isSuperAdmin;
  async function apply() {
    setBusy(true);
    try {
      await request(`admin/staff/${staff.id}/super-admin`, "PUT", { superAdmin: next });
      toast.success(next ? `${staff.firstName} is now a Super Admin.` : `Super Admin removed from ${staff.firstName}.`);
      setConfirm(false);
      router.refresh();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }
  return confirm ? (
    <div className="ops-notice" role="alertdialog" aria-label="Confirm Super Admin change">
      <div>
        <b>{next ? `Give ${staff.firstName} full, unrestricted access to everything, including staff and roles?` : `Remove Super Admin from ${staff.firstName}? They keep only their assigned role.`}</b>
        <div className="ops-actions">
          <button type="button" className={`ops-btn ${next ? "ops-primary" : "ops-danger"}`} disabled={busy} onClick={apply}>
            {busy ? "Saving…" : next ? "Make Super Admin" : "Remove Super Admin"}
          </button>
          <button type="button" className="ops-btn" disabled={busy} onClick={() => setConfirm(false)}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  ) : (
    <button type="button" className="ops-btn" onClick={() => setConfirm(true)}>
      <ShieldCheck size={15} aria-hidden /> {next ? "Make Super Admin" : "Remove Super Admin"}
    </button>
  );
}

/* ───────── Self-service ───────── */
export function ProfileDetailsForm({ user }) {
  const router = useRouter();
  const s = useFormState({ firstName: user.firstName, lastName: user.lastName, countryCode: user.countryCode, number: user.number });
  async function submit(e) {
    e.preventDefault();
    const check = formValidation.profile.validate({ ...s.form, email: user.email });
    if (!check.valid) {
      s.setErrors(check.errors);
      s.setMessage("Check the highlighted fields.");
      toast.error("Check the highlighted fields.");
      return;
    }
    s.setErrors({});
    if (await s.run(() => request("admin/profile", "PATCH", s.form))) {
      toast.success("Profile saved.");
      router.refresh();
    }
  }
  return (
    <form className="ops-card ops-form" onSubmit={submit} noValidate>
      <p className="ops-label">Profile / details</p>
      <Status message={s.message} />
      <fieldset disabled={s.busy} className="ops-grid">
        <Field label="First name" name="firstName" error={s.errors.firstName}>
          <input {...s.bind("firstName")} autoComplete="given-name" maxLength={60} />
        </Field>
        <Field label="Last name" name="lastName" error={s.errors.lastName}>
          <input {...s.bind("lastName")} autoComplete="family-name" maxLength={60} />
        </Field>
        <Field label="Email" name="email" wide hint="Your sign-in email can only be changed by a staff manager.">
          <input value={user.email} readOnly aria-readonly />
        </Field>
        <PhoneInputs bind={s.bind} errors={s.errors} />
      </fieldset>
      <div className="ops-save">
        <button className="ops-btn ops-primary" disabled={s.busy}>
          <Save size={16} aria-hidden /> {s.busy ? "Saving…" : "Save profile"}
        </button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const s = useFormState({ currentPassword: "", password: "", confirmPassword: "" });
  const [done, setDone] = useState("");
  async function submit(e) {
    e.preventDefault();
    setDone("");
    const check = formValidation.reset.validate(s.form);
    const errors = { ...check.errors };
    if (!s.form.currentPassword) errors.currentPassword = ["Enter your current password"];
    if (Object.keys(errors).length) {
      s.setErrors(errors);
      s.setMessage("Check the highlighted fields.");
      toast.error("Check the highlighted fields.");
      return;
    }
    s.setErrors({});
    const r = await s.run(() => request("admin/password", "POST", s.form));
    if (r) {
      s.setForm({ currentPassword: "", password: "", confirmPassword: "" });
      setDone(r.message);
      toast.success(r.message);
    }
  }
  return (
    <form className="ops-card ops-form" onSubmit={submit} noValidate>
      <p className="ops-label">Security / password</p>
      <Status message={done || s.message} ok={Boolean(done)} />
      <fieldset disabled={s.busy} className="ops-grid">
        <div className="ops-wide">
          <PasswordInput bind={s.bind} name="currentPassword" label="Current password" error={s.errors.currentPassword} autoComplete="current-password" />
        </div>
        <PasswordInput bind={s.bind} name="password" label="New password" error={s.errors.password} autoComplete="new-password" />
        <PasswordInput bind={s.bind} name="confirmPassword" label="Confirm new password" error={s.errors.confirmPassword} autoComplete="new-password" />
        <div className="ops-wide">
          <PasswordChecklist value={s.form.password} />
        </div>
      </fieldset>
      <p className="ops-help">Changing your password signs out your other devices. This browser stays signed in.</p>
      <div className="ops-save">
        <button className="ops-btn ops-primary" disabled={s.busy}>
          <KeyRound size={16} aria-hidden /> {s.busy ? "Updating…" : "Change password"}
        </button>
      </div>
    </form>
  );
}

export const useStableSort = (rows, key) => useMemo(() => [...rows].sort((a, b) => String(a[key]).localeCompare(String(b[key]))), [rows, key]);
