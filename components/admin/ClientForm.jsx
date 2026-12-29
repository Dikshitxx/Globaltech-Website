"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Save, Trash2 } from "lucide-react";
import { clientBody } from "@/lib/admin/client-policies";
import { request } from "./client";
import { ImageField } from "./ContentAdmin";
import { uploadImage } from "./binary";
import { Field } from "./StaffForms";
import { toast } from "./toast";

const blank = {
  name: "",
  logo: "",
  logoAlt: "",
  position: 0,
  active: false,
  featured: false,
  onClientsPage: true,
};

function validationErrors(error) {
  return error.issues.reduce((result, issue) => {
    const key = issue.path.join(".") || "_form";
    (result[key] ||= []).push(issue.message);
    return result;
  }, {});
}

export default function ClientForm({ initial, canSave, canStatus, canDelete }) {
  const router = useRouter();
  const [form, setForm] = useState(() => ({
    ...blank,
    name: initial?.name ?? "",
    logo: initial?.logo ?? "",
    logoAlt: initial?.logoAlt ?? "",
    position: initial?.position ?? 0,
    active: Boolean(initial?.active),
    featured: Boolean(initial?.featured),
    onClientsPage: initial?.onClientsPage ?? true,
  }));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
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
      position: Number(form.position),
      ...(canStatus ? {} : { active: undefined }),
    };
    if (!canStatus) delete payload.active;
    const parsed = clientBody.safeParse(payload);
    if (!parsed.success) {
      setErrors(validationErrors(parsed.error));
      setMessage("Please correct the highlighted fields.");
      return;
    }

    setBusy(true);
    setMessage("");
    setErrors({});
    try {
      await request(`admin/clients${initial?.id ? `/${initial.id}` : ""}`, initial?.id ? "PUT" : "POST", parsed.data);
      toast.success(`Client “${form.name}” ${initial?.id ? "updated" : "created"}.`);
      router.push("/admin/clients");
      router.refresh();
    } catch (error) {
      setErrors(error.errors || {});
      setMessage(error.message || "Unable to save this client.");
      toast.error(error.message || "Unable to save this client.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!initial?.id || busy || !canDelete) return;
    setBusy(true);
    try {
      await request(`admin/clients/${initial.id}`, "DELETE");
      toast.success(`Client “${initial.name}” deleted.`);
      router.push("/admin/clients");
      router.refresh();
    } catch (error) {
      setMessage(error.message || "Unable to delete this client.");
      toast.error(error.message || "Unable to delete this client.");
      setConfirmDelete(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="ops-form" onSubmit={save} noValidate>
      {message && <p className="ops-notice" role="alert">{message}</p>}
      {!canSave && <p className="ops-notice" role="note">Read only: your role can view this client but cannot edit it.</p>}
      <fieldset disabled={!canSave || busy} className="ops-invoice-stack">
        <section className="ops-card">
          <p className="ops-label">Client information</p>
          <div className="ops-grid">
            <Field label="Company name" name="name" error={errors.name}>
              <input value={form.name} maxLength={191} required onChange={(event) => set("name", event.target.value)} />
            </Field>
            <Field label="Logo alternative text" name="logoAlt" error={errors.logoAlt} hint="Used by screen readers. Leave blank to use the company name plus ‘logo’." >
              <input value={form.logoAlt} maxLength={255} onChange={(event) => set("logoAlt", event.target.value)} />
            </Field>
            <ImageField
              label="Client logo"
              name="logo"
              value={form.logo}
              onChange={(value) => set("logo", value)}
              error={errors.logo}
              hint="Use the existing logo asset or upload a replacement."
              disabled={!canSave || busy}
              uploader={(file) => uploadImage(file, `/api/v1/admin/images/clients?mode=${initial?.id ? "edit" : "create"}`)}
            />
          </div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Website placement</p>
          <div className="ops-grid">
            <Field label="Display order" name="position" error={errors.position}>
              <input type="number" min="0" step="1" value={form.position} onChange={(event) => set("position", event.target.value)} />
            </Field>
            {canStatus ? (
              <label className="ops-check">
                <input type="checkbox" checked={Boolean(form.active)} onChange={(event) => set("active", event.target.checked)} />
                <span>Active<small>Active clients can appear on the public website.</small></span>
              </label>
            ) : (
              <p className="ops-weak">Status: {form.active ? "Active" : "Inactive"}. The clients.status permission is required to change it.</p>
            )}
            <label className="ops-check">
              <input type="checkbox" checked={Boolean(form.featured)} onChange={(event) => set("featured", event.target.checked)} />
              <span>Featured on homepage<small>Featured active clients appear in the homepage logo ticker.</small></span>
            </label>
            <label className="ops-check">
              <input type="checkbox" checked={Boolean(form.onClientsPage)} onChange={(event) => set("onClientsPage", event.target.checked)} />
              <span>Show on Clients page<small>Choose which active clients appear in the directory grid.</small></span>
            </label>
          </div>
        </section>
      </fieldset>

      <div className="ops-save">
        <button className="ops-btn ops-primary" type="submit" disabled={!canSave || busy}>
          <Save size={15} aria-hidden /> {busy ? "Saving…" : initial?.id ? "Save changes" : "Create client"}
        </button>
        <Link className="ops-btn" href="/clients" target="_blank" rel="noreferrer">
          <ArrowUpRight size={14} aria-hidden /> Preview Clients page
        </Link>
        {canDelete && initial?.id && !confirmDelete && (
          <button type="button" className="ops-btn ops-danger" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={14} aria-hidden /> Delete client
          </button>
        )}
        {confirmDelete && (
          <span className="ops-row-confirm" role="group" aria-label={`Confirm deleting ${initial.name}`}>
            <span>Delete “{initial.name}”?</span>
            <button type="button" className="ops-btn ops-danger" disabled={busy} onClick={remove}>Confirm delete</button>
            <button type="button" className="ops-btn" disabled={busy} onClick={() => setConfirmDelete(false)}>Cancel</button>
          </span>
        )}
      </div>
    </form>
  );
}
