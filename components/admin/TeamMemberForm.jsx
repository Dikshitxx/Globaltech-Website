"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Trash2 } from "lucide-react";
import { TEAM_DEPARTMENTS, teamMemberBody } from "@/lib/admin/team-member-policies";
import { request } from "./client";
import { ImageField } from "./ContentAdmin";
import { uploadImage } from "./binary";
import { Field } from "./StaffForms";
import { toast } from "./toast";

const blank = {
  name: "",
  position: "",
  department: "",
  departmentOrder: "",
  image: "",
  bio: "",
  email: "",
  linkedInUrl: "",
  whatsapp: "",
  displayOrder: 0,
  isCeo: false,
  published: false,
};

function validationErrors(error) {
  return error.issues.reduce((result, issue) => {
    const key = issue.path.join(".") || "_form";
    (result[key] ||= []).push(issue.message);
    return result;
  }, {});
}

export default function TeamMemberForm({ initial, canSave, canPublish, canDelete }) {
  const router = useRouter();
  const [form, setForm] = useState(() => ({
    ...blank,
    ...initial,
    image: initial?.image ?? "",
    bio: initial?.bio ?? "",
    email: initial?.email ?? "",
    linkedInUrl: initial?.linkedInUrl ?? "",
    whatsapp: initial?.whatsapp ?? "",
  }));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function save(event) {
    event.preventDefault();
    if (busy || uploading || !canSave) return;
    const payload = {
      ...form,
      displayOrder: Number(form.displayOrder),
    };
    if (!canPublish) delete payload.published;
    const parsed = teamMemberBody.safeParse(payload);
    if (!parsed.success) {
      setErrors(validationErrors(parsed.error));
      setMessage("Please correct the highlighted fields.");
      return;
    }

    setBusy(true);
    setMessage("");
    setErrors({});
    try {
      await request(`admin/team-members${initial?.id ? `/${initial.id}` : ""}`, initial?.id ? "PUT" : "POST", parsed.data);
      toast.success(`Team profile for ${form.name} ${initial?.id ? "updated" : "created"}.`);
      router.push("/admin/team");
      router.refresh();
    } catch (error) {
      setErrors(error.errors || {});
      setMessage(error.message || "Unable to save this team profile.");
      toast.error(error.message || "Unable to save this team profile.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!initial?.id || busy || !canDelete) return;
    setBusy(true);
    try {
      await request(`admin/team-members/${initial.id}`, "DELETE");
      toast.success(`Team profile for ${initial.name} deleted.`);
      router.push("/admin/team");
      router.refresh();
    } catch (error) {
      setMessage(error.message || "Unable to delete this team profile.");
      toast.error(error.message || "Unable to delete this team profile.");
      setConfirmDelete(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="ops-form" onSubmit={save} noValidate>
      {message && <p className="ops-notice" role="alert">{message}</p>}
      {!canSave && <p className="ops-notice" role="note">Read only: your role can view this profile but cannot edit it.</p>}
      <fieldset disabled={!canSave || busy} className="ops-invoice-stack">
        <section className="ops-card">
          <p className="ops-label">Profile information</p>
          <div className="ops-grid">
            <Field label="Full name" name="name" error={errors.name}>
              <input value={form.name} maxLength={191} required onChange={(event) => set("name", event.target.value)} />
            </Field>
            <Field label="Position" name="position" error={errors.position}>
              <input value={form.position} maxLength={191} required onChange={(event) => set("position", event.target.value)} />
            </Field>
            <Field label="Department" name="department" error={errors.department}>
              <select value={form.department} required onChange={(event) => set("department", event.target.value)}>
                <option value="">Choose a department</option>
                {TEAM_DEPARTMENTS.map((department) => <option key={department} value={department}>{department}</option>)}
              </select>
            </Field>
            <ImageField
              label="Profile image"
              name="image"
              value={form.image}
              onChange={(value) => set("image", value)}
              error={errors.image}
              hint="Upload a portrait using the shared website media library."
              disabled={!canSave || busy}
              onBusyChange={setUploading}
              uploader={(file) => uploadImage(file, `/api/v1/admin/team-members/images?mode=${initial?.id ? "edit" : "create"}`)}
            />
            <Field label="Biography" name="bio" error={errors.bio} wide hint="Optional. Use plain text; line breaks are kept on the public profile.">
              <textarea value={form.bio} maxLength={5000} rows={6} onChange={(event) => set("bio", event.target.value)} />
            </Field>
          </div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Public details and placement</p>
          <div className="ops-grid">
            <Field label="Public email" name="email" error={errors.email} hint="Optional. This address is displayed on the public team page when the profile is published.">
              <input type="email" value={form.email ?? ""} maxLength={254} onChange={(event) => set("email", event.target.value)} />
            </Field>
            <Field label="LinkedIn profile" name="linkedInUrl" error={errors.linkedInUrl} hint="Optional. Use the full HTTPS profile URL.">
              <input type="url" value={form.linkedInUrl ?? ""} maxLength={512} onChange={(event) => set("linkedInUrl", event.target.value)} />
            </Field>
            <Field label="WhatsApp number" name="whatsapp" error={errors.whatsapp} hint="Optional. Enter 8–15 digits, including the country code, without + or spaces.">
              <input type="tel" inputMode="numeric" value={form.whatsapp ?? ""} maxLength={15} onChange={(event) => set("whatsapp", event.target.value)} />
            </Field>
            <Field label="Display order" name="displayOrder" error={errors.displayOrder} hint="Lower values appear first within a department.">
              <input type="number" min="0" step="1" value={form.displayOrder} onChange={(event) => set("displayOrder", event.target.value)} />
            </Field>
            <Field label="Department order" name="departmentOrder" error={errors.departmentOrder} hint="Lower values show the department first. Leave blank to keep the department's current order, or append a new department. Saving an order updates every member in that department.">
              <input type="number" min="0" step="1" value={form.departmentOrder} onChange={(event) => set("departmentOrder", event.target.value)} />
            </Field>
            <label className="ops-check">
              <input type="checkbox" checked={Boolean(form.isCeo)} onChange={(event) => set("isCeo", event.target.checked)} />
              <span>CEO profile<small>Only one profile can be designated CEO. Saving this designation clears it from the previous CEO profile.</small></span>
            </label>
            {canPublish ? (
              <label className="ops-check">
                <input type="checkbox" checked={Boolean(form.published)} onChange={(event) => set("published", event.target.checked)} />
                <span>Published<small>Published profiles appear on the public Team page. Their public email, if provided, is visible there.</small></span>
              </label>
            ) : (
              <p className="ops-weak">Status: {form.published ? "Published" : "Unpublished"}. The team.publish permission is required to change it.</p>
            )}
          </div>
        </section>
      </fieldset>
      <div className="ops-save">
        <button className="ops-btn ops-primary" type="submit" disabled={!canSave || busy || uploading}>
          <Save size={15} aria-hidden /> {busy ? "Saving…" : uploading ? "Uploading image…" : initial?.id ? "Save changes" : "Create team member"}
        </button>
        {canDelete && initial?.id && !confirmDelete && (
          <button type="button" className="ops-btn ops-danger" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={14} aria-hidden /> Delete profile
          </button>
        )}
        {confirmDelete && (
          <span className="ops-row-confirm" role="group" aria-label={`Confirm deleting ${initial.name}`}>
            <span>Delete {initial.name}&apos;s profile?</span>
            <button type="button" className="ops-btn ops-danger" disabled={busy} onClick={remove}>Confirm delete</button>
            <button type="button" className="ops-btn" disabled={busy} onClick={() => setConfirmDelete(false)}>Cancel</button>
          </span>
        )}
      </div>
    </form>
  );
}
