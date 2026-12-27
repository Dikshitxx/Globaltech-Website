"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { serviceCategoryBody } from "@/lib/admin/service-policies";
import { request } from "./client";
import { toast } from "./toast";

const empty = { name: "", slug: "", description: "", position: 0 };

function slugify(value) {
  return String(value).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function validationErrors(error) {
  return error.issues.reduce((result, issue) => {
    const key = issue.path.join(".") || "_form";
    (result[key] ||= []).push(issue.message);
    return result;
  }, {});
}

function Field({ label, name, error, wide, children }) {
  return (
    <label className={wide ? "ops-wide" : ""}>
      {label}
      {children}
      {error?.length > 0 && <small className="ops-error" id={`err-${name}`} role="alert">{error.join(" ")}</small>}
    </label>
  );
}

export default function ServiceCategories({ initial, canManage }) {
  const router = useRouter();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [confirmId, setConfirmId] = useState(null);

  function startCreate() {
    setEditing("new");
    setForm({ ...empty, position: initial.length * 10 });
    setErrors({});
    setSlugTouched(false);
  }

  function startEdit(category) {
    setEditing(category.id);
    setForm({ name: category.name, slug: category.slug, description: category.description || "", position: category.position });
    setErrors({});
    setSlugTouched(true);
  }

  async function save(event) {
    event.preventDefault();
    const parsed = serviceCategoryBody.safeParse({ ...form, position: Number(form.position) });
    if (!parsed.success) {
      setErrors(validationErrors(parsed.error));
      toast.error("Please correct the highlighted fields.");
      return;
    }
    setBusy("save");
    try {
      await request(`admin/service-categories${editing === "new" ? "" : `/${editing}`}`, editing === "new" ? "POST" : "PUT", parsed.data);
      toast.success(editing === "new" ? "Category created." : "Category updated.");
      setEditing(null);
      router.refresh();
    } catch (error) {
      setErrors(error.errors || {});
      toast.error(error.message);
    } finally {
      setBusy("");
    }
  }

  async function move(category, direction) {
    setBusy(`move-${category.id}`);
    try {
      await request(`admin/service-categories/${category.id}`, "PATCH", { move: direction });
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy("");
    }
  }

  async function remove(category) {
    setBusy(`delete-${category.id}`);
    try {
      await request(`admin/service-categories/${category.id}`, "DELETE");
      toast.success(`“${category.name}” deleted.`);
      setConfirmId(null);
      router.refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <>
      {editing !== null && (
        <form className="ops-form" onSubmit={save}>
          <fieldset className="ops-invoice-stack" disabled={!canManage || Boolean(busy)}>
            <section className="ops-card">
              <p className="ops-label">{editing === "new" ? "New category" : "Edit category"}</p>
              <div className="ops-grid">
                <Field label="Category name" name="name" error={errors.name}>
                  <input value={form.name} maxLength={191} onChange={(event) => {
                    const name = event.target.value;
                    setForm((current) => ({ ...current, name, ...(!slugTouched ? { slug: slugify(name) } : {}) }));
                  }} />
                </Field>
                <Field label="URL slug" name="slug" error={errors.slug}>
                  <input value={form.slug} maxLength={191} onChange={(event) => {
                    setSlugTouched(true);
                    setForm((current) => ({ ...current, slug: event.target.value.toLowerCase() }));
                  }} />
                </Field>
                <Field label="Description" name="description" wide error={errors.description}>
                  <textarea value={form.description} rows={3} maxLength={8000} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
                </Field>
                <Field label="Display order" name="position" error={errors.position}>
                  <input type="number" min="0" value={form.position} onChange={(event) => setForm((current) => ({ ...current, position: event.target.value }))} />
                </Field>
              </div>
            </section>
            <div className="ops-actions">
              <button type="submit" className="ops-btn ops-primary"><Save size={14} aria-hidden /> {busy === "save" ? "Saving…" : "Save category"}</button>
              <button type="button" className="ops-btn" onClick={() => setEditing(null)}><X size={14} aria-hidden /> Cancel</button>
            </div>
          </fieldset>
        </form>
      )}

      {canManage && editing === null && (
        <div className="ops-actions">
          <button type="button" className="ops-btn ops-primary" onClick={startCreate}><Plus size={14} aria-hidden /> New category</button>
        </div>
      )}

      <section className="ops-card">
        <div className="ops-cardhead">
          <div>
            <p className="ops-label">Records / service taxonomy</p>
            <h2>Service categories</h2>
          </div>
          <span className="ops-count">{initial.length.toLocaleString("en")} categories</span>
        </div>
        {initial.length ? (
        <div className="ops-scroll" tabIndex={0} role="region" aria-label="Service categories">
          <table>
            <thead><tr><th>#</th><th>Category</th><th>Services</th><th>Actions</th></tr></thead>
            <tbody>
              {initial.map((category, index) => (
                <tr key={category.id}>
                  <td data-label="#">{index + 1}</td>
                  <td data-label="Category"><span className="ops-content-title">{category.name}<small>/{category.slug}</small></span></td>
                  <td data-label="Services">{category._count.services}</td>
                  <td data-label="Actions">
                    {confirmId === category.id ? (
                      <span className="ops-row-confirm" role="group" aria-label={`Confirm deleting ${category.name}`}>
                        <button type="button" className="ops-btn ops-danger" disabled={Boolean(busy)} onClick={() => remove(category)}>{busy === `delete-${category.id}` ? "Deleting…" : "Delete"}</button>
                        <button type="button" className="ops-btn" disabled={Boolean(busy)} onClick={() => setConfirmId(null)}>Cancel</button>
                      </span>
                    ) : (
                      <span className="ops-actions">
                        {canManage && <>
                          <button type="button" className="ops-btn" title="Move up" aria-label={`Move ${category.name} up`} disabled={Boolean(busy) || index === 0} onClick={() => move(category, "up")}><ArrowUp size={14} aria-hidden /></button>
                          <button type="button" className="ops-btn" title="Move down" aria-label={`Move ${category.name} down`} disabled={Boolean(busy) || index === initial.length - 1} onClick={() => move(category, "down")}><ArrowDown size={14} aria-hidden /></button>
                          <button type="button" className="ops-btn" onClick={() => startEdit(category)}><Pencil size={14} aria-hidden /> Edit</button>
                          <button type="button" className="ops-btn ops-danger" title="Delete" aria-label={`Delete ${category.name}`} onClick={() => setConfirmId(category.id)}><Trash2 size={14} aria-hidden /></button>
                        </>}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        ) : <p className="ops-empty">No service categories yet. Create a category to organize services.</p>}
      </section>
    </>
  );
}
