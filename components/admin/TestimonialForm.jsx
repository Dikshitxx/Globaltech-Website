"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Trash2 } from "lucide-react";
import { testimonialBody } from "@/lib/admin/client-policies";
import { request } from "./client";
import { ImageField } from "./ContentAdmin";
import { uploadTestimonialImage } from "./binary";
import { Field } from "./StaffForms";
import { toast } from "./toast";

const blank = {
  quote: "",
  clientName: "",
  position: "",
  company: "",
  companyLogo: "",
  avatarUrl: "",
  clientType: "",
  city: "",
  latitude: "",
  longitude: "",
  active: false,
  featured: false,
  sample: false,
  displayOrder: 0,
};

function validationErrors(error) {
  return error.issues.reduce((result, issue) => {
    const key = issue.path.join(".") || "_form";
    (result[key] ||= []).push(issue.message);
    return result;
  }, {});
}

export default function TestimonialForm({ initial, canSave, canPublish, canDelete }) {
  const router = useRouter();
  const [form, setForm] = useState(() => ({
    ...blank,
    quote: initial?.quote ?? "",
    clientName: initial?.clientName ?? "",
    position: initial?.position ?? "",
    company: initial?.company ?? "",
    companyLogo: initial?.companyLogo ?? "",
    avatarUrl: initial?.avatarUrl ?? "",
    clientType: initial?.clientType ?? "",
    city: initial?.city ?? "",
    latitude: initial?.latitude ?? "",
    longitude: initial?.longitude ?? "",
    active: Boolean(initial?.active),
    featured: Boolean(initial?.featured),
    sample: Boolean(initial?.sample),
    displayOrder: initial?.displayOrder ?? 0,
  }));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState({ avatarUrl: false, companyLogo: false });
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
    if (busy || !canSave) return;
    const payload = {
      ...form,
      latitude: form.latitude === "" ? Number.NaN : Number(form.latitude),
      longitude: form.longitude === "" ? Number.NaN : Number(form.longitude),
      displayOrder: Number(form.displayOrder),
      ...(initial?.id ? { expectedVersion: initial.version } : {}),
    };
    if (!canPublish) {
      delete payload.active;
      delete payload.featured;
    }
    const parsed = testimonialBody.safeParse(payload);
    if (!parsed.success) {
      setErrors(validationErrors(parsed.error));
      setMessage("Please correct the highlighted fields.");
      return;
    }

    setBusy(true);
    setMessage("");
    setErrors({});
    try {
      await request(`admin/testimonials${initial?.id ? `/${initial.id}` : ""}`, initial?.id ? "PUT" : "POST", parsed.data);
      toast.success(`Testimonial from “${form.clientName}” ${initial?.id ? "updated" : "created"}.`);
      router.push("/admin/testimonials");
      router.refresh();
    } catch (error) {
      setErrors(error.errors || {});
      setMessage(error.message || "Unable to save this testimonial.");
      toast.error(error.message || "Unable to save this testimonial.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!initial?.id || busy || !canDelete) return;
    setBusy(true);
    try {
      await request(`admin/testimonials/${initial.id}`, "DELETE");
      toast.success(`Testimonial from “${initial.clientName}” deleted.`);
      router.push("/admin/testimonials");
      router.refresh();
    } catch (error) {
      setMessage(error.message || "Unable to delete this testimonial.");
      toast.error(error.message || "Unable to delete this testimonial.");
      setConfirmDelete(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="ops-form" onSubmit={save} noValidate>
      {message && <p className="ops-notice" role="alert">{message}</p>}
      {!canSave && <p className="ops-notice" role="note">Read only: your role can view this testimonial but cannot edit it.</p>}
      <fieldset disabled={!canSave || busy} className="ops-invoice-stack">
        <section className="ops-card">
          <p className="ops-label">Testimonial</p>
          <div className="ops-grid">
            <Field label="Client name" name="clientName" error={errors.clientName}>
              <input value={form.clientName} maxLength={191} required onChange={(event) => set("clientName", event.target.value)} />
            </Field>
            <Field label="Role or position" name="position" error={errors.position}>
              <input value={form.position} maxLength={191} onChange={(event) => set("position", event.target.value)} />
            </Field>
            <Field label="Company" name="company" error={errors.company}>
              <input value={form.company} maxLength={191} onChange={(event) => set("company", event.target.value)} />
            </Field>
            <Field label="Testimonial" name="quote" error={errors.quote} wide>
              <textarea value={form.quote} rows={6} maxLength={5000} required onChange={(event) => set("quote", event.target.value)} />
            </Field>
            <ImageField
              label="Your photo (optional)"
              name="avatarUrl"
              value={form.avatarUrl}
              onChange={(value) => set("avatarUrl", value)}
              disabled={!canSave || busy}
              accept="image/jpeg,image/png,image/webp"
              uploader={(file) => uploadTestimonialImage(file, "avatar", !initial?.id)}
              onBusyChange={(value) => setUploading((current) => ({ ...current, avatarUrl: value }))}
            />
            <ImageField
              label="Company logo (optional)"
              name="companyLogo"
              value={form.companyLogo}
              onChange={(value) => set("companyLogo", value)}
              error={errors.companyLogo}
              disabled={!canSave || busy}
              accept="image/jpeg,image/png,image/webp"
              uploader={(file) => uploadTestimonialImage(file, "companyLogo", !initial?.id)}
              onBusyChange={(value) => setUploading((current) => ({ ...current, companyLogo: value }))}
            />
          </div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Homepage globe and visibility</p>
          <div className="ops-grid">
            <Field label="Industry" name="clientType" error={errors.clientType}>
              <input value={form.clientType} maxLength={80} required onChange={(event) => set("clientType", event.target.value)} />
            </Field>
            <Field label="City" name="city" error={errors.city}>
              <input value={form.city} maxLength={120} required onChange={(event) => set("city", event.target.value)} />
            </Field>
            <Field label="Latitude" name="latitude" error={errors.latitude}>
              <input type="number" min="-90" max="90" step="any" value={form.latitude} required onChange={(event) => set("latitude", event.target.value)} />
            </Field>
            <Field label="Longitude" name="longitude" error={errors.longitude}>
              <input type="number" min="-180" max="180" step="any" value={form.longitude} required onChange={(event) => set("longitude", event.target.value)} />
            </Field>
            {canPublish ? (
              <label className="ops-check">
              <input type="checkbox" checked={Boolean(form.active)} onChange={(event) => {
                set("active", event.target.checked);
                if (!event.target.checked) set("featured", false);
              }} />
                <span>Published<small>Published testimonials appear on the homepage and Testimonials page.</small></span>
              </label>
            ) : (
              <p className="ops-weak">Status: {form.active ? "Published" : "Draft"}. The testimonials.publish permission is required to change it.</p>
            )}
            {canPublish && (
              <label className="ops-check">
                <input type="checkbox" checked={Boolean(form.featured)} disabled={!form.active || (initial?.status && initial.status !== "APPROVED")} onChange={(event) => set("featured", event.target.checked)} />
                <span>Featured on homepage<small>Only approved, active featured testimonials appear in the homepage carousel.</small></span>
              </label>
            )}
            <label className="ops-check">
              <input type="checkbox" checked={Boolean(form.sample)} onChange={(event) => set("sample", event.target.checked)} />
              <span>Sample content<small>Shows the existing sample-content notice on public testimonial sections.</small></span>
            </label>
            <Field label="Display order" name="displayOrder" error={errors.displayOrder}>
              <input type="number" min="0" step="1" value={form.displayOrder} onChange={(event) => set("displayOrder", event.target.value)} />
            </Field>
          </div>
        </section>
      </fieldset>
      <div className="ops-save">
        <button className="ops-btn ops-primary" type="submit" disabled={!canSave || busy || uploading.avatarUrl || uploading.companyLogo}>
          <Save size={15} aria-hidden /> {busy ? "Saving…" : uploading.avatarUrl || uploading.companyLogo ? "Uploading image…" : initial?.id ? "Save changes" : "Create testimonial"}
        </button>
        {canDelete && initial?.id && !confirmDelete && (
          <button type="button" className="ops-btn ops-danger" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={14} aria-hidden /> Delete testimonial
          </button>
        )}
        {confirmDelete && (
          <span className="ops-row-confirm" role="group" aria-label={`Confirm deleting testimonial from ${initial.clientName}`}>
            <span>Delete testimonial from “{initial.clientName}”?</span>
            <button type="button" className="ops-btn ops-danger" disabled={busy} onClick={remove}>Confirm delete</button>
            <button type="button" className="ops-btn" disabled={busy} onClick={() => setConfirmDelete(false)}>Cancel</button>
          </span>
        )}
      </div>
    </form>
  );
}
