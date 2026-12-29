"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash2, Upload, X } from "lucide-react";
import { serviceBody } from "@/lib/admin/service-policies";
import { request } from "./client";
import { toast } from "./toast";
import { uploadImage } from "./binary";

const blank = {
  title: "",
  slug: "",
  categoryId: "",
  tagline: "",
  description: "",
  homeDescription: "",
  homeImageAlt: "",
  fullDescription: "",
  heroHeading: "",
  heroDescription: "",
  image: "",
  imageAlt: "",
  chips: [],
  features: [],
  benefits: [],
  useCases: [],
  idealFor: [],
  highlights: [],
  images: [],
  seoTitle: "",
  seoDescription: "",
  published: false,
  featured: false,
  position: 0,
  homeIcon: "default",
  homeCardWide: false,
  navIcon: "service",
  relatedServiceIds: [],
};

const listFields = [
  ["chips", "Homepage feature chips"],
  ["features", "Features"],
  ["benefits", "Benefits"],
  ["useCases", "Use cases"],
  ["idealFor", "Ideal for"],
  ["highlights", "Highlights"],
];

const homeIcons = [
  ["default", "Default"],
  ["managed-it", "Managed IT"],
  ["software-development", "Software development"],
  ["cybersecurity", "Cybersecurity"],
  ["cloud", "Cloud"],
  ["data-analytics", "Data analytics"],
  ["custom-software", "Custom software"],
];

const navIcons = [
  ["service", "Service"],
  ["cloud", "Cloud"],
  ["product", "Product"],
  ["company", "Company"],
  ["team", "Team"],
  ["resource", "Resource"],
];

function lines(value) {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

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

function Field({ label, name, error, hint, wide, children }) {
  return (
    <label className={wide ? "ops-wide" : ""}>
      {label}
      {children}
      {hint && <small>{hint}</small>}
      {error?.length > 0 && <small className="ops-error" id={`err-${name}`} role="alert">{error.join(" ")}</small>}
    </label>
  );
}

function ImagePicker({ label, name, value, onChange, error, hint, disabled, mode }) {
  const [uploading, setUploading] = useState(false);
  async function choose(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      onChange(await uploadImage(file, `/api/v1/admin/images/services?mode=${mode}`));
      toast.info("Image uploaded. Save the service to keep it.");
    } catch (failure) {
      toast.error(failure.message);
    } finally {
      setUploading(false);
    }
  }
  return (
    <div className="ops-wide ops-rich">
      <span className="ops-rich-label">{label}</span>
      <div className="ops-image-pick">
        {value && <Image alt="" src={value} width={600} height={400} unoptimized />}
        <div className="ops-actions">
          <label className="ops-btn" aria-disabled={disabled || uploading}>
            <Upload size={15} aria-hidden /> {uploading ? "Uploading…" : value ? "Change image" : "Upload image"}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden disabled={disabled || uploading} onChange={choose} />
          </label>
          {value && <button type="button" className="ops-btn ops-danger" disabled={disabled || uploading} onClick={() => onChange("")}><X size={15} aria-hidden /> Remove</button>}
        </div>
      </div>
      {hint && <small>{hint}</small>}
      {error?.length > 0 && <small className="ops-error" id={`err-${name}`} role="alert">{error.join(" ")}</small>}
    </div>
  );
}

export default function ServiceForm({ initial, id, categories, services, canSave, canPublish }) {
  const router = useRouter();
  const [form, setForm] = useState(() => ({ ...blank, ...initial }));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const relatedOptions = useMemo(() => services.filter((service) => service.id !== id), [id, services]);

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function setImage(index, key, value) {
    set("images", form.images.map((image, current) => current === index ? { ...image, [key]: value } : image));
  }

  function submitErrors(text, issues = {}) {
    setMessage(text);
    setErrors(issues);
    toast.error(text);
  }

  async function save(event) {
    event.preventDefault();
    if (busy || !canSave) return;
    const payload = {
      ...form,
      categoryId: Number(form.categoryId),
      position: Number(form.position),
      relatedServiceIds: form.relatedServiceIds.map(Number),
      images: form.images.filter((image) => image.url.trim()),
      ...(canPublish ? { published: Boolean(form.published) } : {}),
    };
    if (!canPublish) delete payload.published;
    const parsed = serviceBody.safeParse(payload);
    if (!parsed.success) {
      submitErrors("Please correct the highlighted fields.", validationErrors(parsed.error));
      return;
    }

    setBusy(true);
    setMessage("");
    setErrors({});
    try {
      await request(`admin/services${id ? `/${id}` : ""}`, id ? "PUT" : "POST", parsed.data);
      toast.success(`Service “${form.title}” ${id ? "updated" : "created"}.`);
      router.push("/admin/services");
      router.refresh();
    } catch (error) {
      submitErrors(error.message, error.errors || {});
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="ops-form" onSubmit={save} noValidate>
      {message && <p className="ops-error" role="alert" tabIndex={-1}>{message}</p>}
      <fieldset disabled={!canSave || busy} className="ops-invoice-stack">
        <section className="ops-card">
          <p className="ops-label">Service details</p>
          <div className="ops-grid">
            <Field label="Service name" name="title" error={errors.title}>
              <input
                value={form.title}
                maxLength={191}
                required
                onChange={(event) => {
                  const title = event.target.value;
                  set("title", title);
                  if (!slugTouched) set("slug", slugify(title));
                }}
              />
            </Field>
            <Field label="URL slug" name="slug" error={errors.slug} hint={`/services/${form.slug || "service-name"}`}>
              <input
                value={form.slug}
                maxLength={191}
                required
                onChange={(event) => {
                  setSlugTouched(true);
                  set("slug", event.target.value.toLowerCase());
                }}
              />
            </Field>
            <Field label="Category" name="categoryId" error={errors.categoryId}>
              <select value={form.categoryId} required onChange={(event) => set("categoryId", event.target.value)}>
                <option value="">Choose a category</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </Field>
            <Field label="Tagline" name="tagline" error={errors.tagline}>
              <input value={form.tagline || ""} maxLength={255} onChange={(event) => set("tagline", event.target.value)} />
            </Field>
            <Field label="Short description" name="description" wide error={errors.description} hint="Shown in service previews, the navigation and contact choices.">
              <textarea value={form.description} rows={3} maxLength={16000} required onChange={(event) => set("description", event.target.value)} />
            </Field>
            <Field label="Homepage card description" name="homeDescription" wide error={errors.homeDescription} hint="Leave blank to use the short description.">
              <textarea value={form.homeDescription || ""} rows={3} maxLength={100000} onChange={(event) => set("homeDescription", event.target.value)} />
            </Field>
            <Field label="Full description" name="fullDescription" wide error={errors.fullDescription}>
              <textarea value={form.fullDescription || ""} rows={8} maxLength={100000} onChange={(event) => set("fullDescription", event.target.value)} />
            </Field>
          </div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Images and homepage presentation</p>
          <div className="ops-grid">
            <ImagePicker label="Primary service image" name="image" value={form.image} onChange={(value) => set("image", value)} error={errors.image} disabled={!canSave || busy} hint="This image appears in service previews and detail pages." mode={id ? "edit" : "create"} />
            <Field label="Image description (alt text)" name="imageAlt" error={errors.imageAlt}>
              <input value={form.imageAlt} maxLength={255} onChange={(event) => set("imageAlt", event.target.value)} />
            </Field>
            <Field label="Homepage image description" name="homeImageAlt" error={errors.homeImageAlt}>
              <input value={form.homeImageAlt || ""} maxLength={255} onChange={(event) => set("homeImageAlt", event.target.value)} />
            </Field>
            <Field label="Homepage icon" name="homeIcon" error={errors.homeIcon}>
              <select value={form.homeIcon} onChange={(event) => set("homeIcon", event.target.value)}>
                {homeIcons.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </Field>
            <Field label="Navigation icon" name="navIcon" error={errors.navIcon}>
              <select value={form.navIcon} onChange={(event) => set("navIcon", event.target.value)}>
                {navIcons.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </Field>
            <label className="ops-check">
              <input type="checkbox" checked={Boolean(form.featured)} onChange={(event) => set("featured", event.target.checked)} />
              <span>Featured on the homepage<small>Only published featured services appear in the homepage showcase.</small></span>
            </label>
            <label className="ops-check">
              <input type="checkbox" checked={Boolean(form.homeCardWide)} onChange={(event) => set("homeCardWide", event.target.checked)} />
              <span>Use the wide homepage card layout</span>
            </label>
            <div className="ops-wide">
              <p className="ops-rich-label">Additional service images</p>
              {form.images.map((image, index) => (
                <div className="ops-card ops-service-image" key={`${index}-${image.url}`}>
                  <ImagePicker label={`Image ${index + 1}`} name={`images.${index}.url`} value={image.url} onChange={(value) => setImage(index, "url", value)} error={errors[`images.${index}.url`]} disabled={!canSave || busy} mode={id ? "edit" : "create"} />
                  <Field label="Image description" name={`images.${index}.alt`} error={errors[`images.${index}.alt`]}>
                    <input value={image.alt || ""} maxLength={255} onChange={(event) => setImage(index, "alt", event.target.value)} />
                  </Field>
                  <button type="button" className="ops-btn ops-danger" onClick={() => set("images", form.images.filter((_, current) => current !== index))}>
                    <Trash2 size={14} aria-hidden /> Remove image
                  </button>
                </div>
              ))}
              <button type="button" className="ops-btn" onClick={() => set("images", [...form.images, { url: "", alt: "" }])}>
                <Plus size={14} aria-hidden /> Add image
              </button>
            </div>
          </div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Hero content and service information</p>
          <div className="ops-grid">
            <Field label="Hero heading" name="heroHeading" error={errors.heroHeading}>
              <input value={form.heroHeading || ""} maxLength={191} onChange={(event) => set("heroHeading", event.target.value)} />
            </Field>
            <Field label="Hero description" name="heroDescription" wide error={errors.heroDescription}>
              <textarea value={form.heroDescription || ""} rows={3} maxLength={100000} onChange={(event) => set("heroDescription", event.target.value)} />
            </Field>
            {listFields.map(([key, label]) => (
              <Field key={key} label={label} name={key} wide error={errors[key]} hint="One item per line.">
                <textarea value={(form[key] || []).join("\n")} rows={4} onChange={(event) => set(key, lines(event.target.value))} />
              </Field>
            ))}
          </div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Related services</p>
          <div className="ops-grid">
            <div className="ops-wide ops-service-related">
              {relatedOptions.length ? relatedOptions.map((service) => (
                <label className="ops-check" key={service.id}>
                  <input
                    type="checkbox"
                    checked={form.relatedServiceIds.includes(service.id)}
                    onChange={(event) => set("relatedServiceIds", event.target.checked
                      ? [...form.relatedServiceIds, service.id]
                      : form.relatedServiceIds.filter((id) => id !== service.id))}
                  />
                  <span>{service.title}<small>{service.published ? "Published" : "Draft"}</small></span>
                </label>
              )) : <p className="ops-empty">There are no other services yet.</p>}
              {errors.relatedServiceIds && <small className="ops-error">{errors.relatedServiceIds.join(" ")}</small>}
            </div>
          </div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Visibility and search</p>
          <div className="ops-grid">
            {canPublish && (
              <label className="ops-check">
                <input type="checkbox" checked={Boolean(form.published)} onChange={(event) => set("published", event.target.checked)} />
                <span>Published<small>Only published services appear on the public website.</small></span>
              </label>
            )}
            <Field label="Display order" name="position" error={errors.position}>
              <input type="number" min="0" value={form.position} onChange={(event) => set("position", event.target.value)} />
            </Field>
            <Field label="SEO title" name="seoTitle" error={errors.seoTitle}>
              <input value={form.seoTitle || ""} maxLength={191} onChange={(event) => set("seoTitle", event.target.value)} />
            </Field>
            <Field label="SEO description" name="seoDescription" wide error={errors.seoDescription}>
              <textarea value={form.seoDescription || ""} rows={3} maxLength={320} onChange={(event) => set("seoDescription", event.target.value)} />
            </Field>
          </div>
        </section>

        <div className="ops-actions">
          <button type="submit" className="ops-btn ops-primary" disabled={!canSave || busy || !categories.length}>
            <Save size={15} aria-hidden /> {busy ? "Saving…" : id ? "Save changes" : "Create service"}
          </button>
          {!categories.length && <span className="ops-error">Create a service category before saving.</span>}
        </div>
      </fieldset>
    </form>
  );
}
