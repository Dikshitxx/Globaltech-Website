"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { slugify } from "@/lib/slug";
import { Field } from "./StaffForms";
import { request } from "./client";
import { uploadImage } from "./binary";
import { toast } from "./toast";

const blank = {
  name: "",
  slug: "",
  categoryId: "",
  tagline: "",
  shortDescription: "",
  description: "",
  heroTitle: "",
  heroDescription: "",
  features: [],
  benefits: [],
  useCases: [],
  idealFor: [],
  highlights: [],
  integrations: [],
  keywords: [],
  images: {
    hero: { src: "", alt: "", width: 300, height: 300 },
    card: { src: "", alt: "", width: 300, height: 300 },
  },
  relatedProductIds: [],
  featured: false,
  published: false,
  position: 1,
  seoTitle: "",
  seoDescription: "",
};

const normalizeErrors = (issues = {}) =>
  Object.fromEntries(Object.entries(issues).map(([key, value]) => [key, Array.isArray(value) ? value : [String(value)]]));

function initialForm(record, relatedProducts) {
  if (!record) {
    const position = Math.max(0, ...relatedProducts.map((product) => Number(product.position) || 0)) + 1;
    return { ...blank, position };
  }
  const images = Object.fromEntries((record.images || []).map(({ role, src, alt, width, height }) => [role.toLowerCase(), { src, alt, width, height }]));
  return {
    ...blank,
    ...record,
    images: {
      hero: { ...blank.images.hero, ...images.hero },
      card: { ...blank.images.card, ...images.card },
    },
    relatedProductIds: (record.relatedProducts || []).map((relation) => relation.relatedProductId),
  };
}

function TextList({ label, values, onChange, error, placeholder }) {
  const update = (index, value) => onChange(values.map((entry, current) => current === index ? value : entry));
  return (
    <div className="ops-wide">
      <p className="ops-rich-label">{label}</p>
      {values.map((value, index) => (
        <div className="ops-repeat" key={`${label}-${index}`}>
          <Field label={`${label} ${index + 1}`} name={`${label}.${index}`} error={error?.[index]}>
            <input value={value} placeholder={placeholder} onChange={(event) => update(index, event.target.value)} />
          </Field>
          <button type="button" className="ops-btn ops-danger" aria-label={`Remove ${label.toLowerCase()} ${index + 1}`} onClick={() => onChange(values.filter((_, current) => current !== index))}>
            <Trash2 size={14} aria-hidden /> Remove
          </button>
        </div>
      ))}
      {!values.length && <p className="ops-weak">No {label.toLowerCase()} added.</p>}
      <button type="button" className="ops-btn" onClick={() => onChange([...values, ""])}>
        <Plus size={14} aria-hidden /> Add {label.toLowerCase().replace(/s$/, "")}
      </button>
      {error?._form && <small className="ops-error">{error._form.join(" ")}</small>}
    </div>
  );
}

function ImageFields({ label, image, onChange, errors, disabled, mode }) {
  const [uploading, setUploading] = useState(false);
  async function choose(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      onChange({ ...image, src: await uploadImage(file, `/api/v1/admin/images/products?mode=${mode}`) });
      toast.info("Image uploaded. Save the product to keep it.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
    }
  }
  return (
    <section className="ops-subcard ops-wide">
      <p className="ops-label">{label} image</p>
      {image.src && (/^\/(?!\/)/.test(image.src) || /^https:\/\//i.test(image.src)) && (
        <div className="ops-image-preview" role="img" aria-label={image.alt || `${label} image preview`} style={{ backgroundImage: `url(${JSON.stringify(image.src)})` }} />
      )}
      <div className="ops-grid">
        <Field label="Image path or HTTPS URL" name={`images.${label}.src`} error={errors[`images.${label}.src`]} hint="Use an existing local image, an HTTPS image URL, or upload a new image.">
          <input value={image.src} onChange={(event) => onChange({ ...image, src: event.target.value })} />
        </Field>
        <Field label="Alt text" name={`images.${label}.alt`} error={errors[`images.${label}.alt`]}>
          <input value={image.alt} onChange={(event) => onChange({ ...image, alt: event.target.value })} />
        </Field>
        <Field label="Width" name={`images.${label}.width`} error={errors[`images.${label}.width`]}>
          <input type="number" min="1" value={image.width} onChange={(event) => onChange({ ...image, width: Number(event.target.value) })} />
        </Field>
        <Field label="Height" name={`images.${label}.height`} error={errors[`images.${label}.height`]}>
          <input type="number" min="1" value={image.height} onChange={(event) => onChange({ ...image, height: Number(event.target.value) })} />
        </Field>
      </div>
      <label className="ops-btn" aria-disabled={disabled || uploading}>
        <Upload size={14} aria-hidden /> {uploading ? "Uploading…" : image.src ? "Replace image" : "Upload image"}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden disabled={disabled || uploading} onChange={choose} />
      </label>
    </section>
  );
}

export default function ProductForm({
  initial,
  categories,
  relatedProducts,
  canSave,
  canPublish,
  canDelete,
  canViewCategories,
}) {
  const router = useRouter();
  const [form, setForm] = useState(() => initialForm(initial, relatedProducts));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: typeof value === "function" ? value(current[key]) : value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function setFeature(index, key, value) {
    set("features", form.features.map((feature, current) => current === index ? { ...feature, [key]: value } : feature));
  }

  function setFeatureDetails(index, details) {
    setFeature(index, "details", details);
  }

  async function save(event) {
    event.preventDefault();
    if (busy || !canSave) return;
    const body = {
      name: form.name,
      slug: form.slug,
      categoryId: Number(form.categoryId),
      tagline: form.tagline,
      shortDescription: form.shortDescription,
      description: form.description,
      heroTitle: form.heroTitle,
      heroDescription: form.heroDescription,
      features: form.features,
      benefits: form.benefits,
      useCases: form.useCases,
      idealFor: form.idealFor,
      highlights: form.highlights,
      integrations: form.integrations,
      keywords: form.keywords,
      images: form.images,
      relatedProductIds: form.relatedProductIds.map(Number),
      featured: Boolean(form.featured),
      position: Number(form.position),
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
      ...(canPublish ? { published: Boolean(form.published) } : {}),
    };
    setBusy(true);
    setMessage("");
    setErrors({});
    try {
      await request(`admin/products${initial ? `/${initial.id}` : ""}`, initial ? "PUT" : "POST", body);
      toast.success(`Product “${form.name}” ${initial ? "updated" : "created"}.`);
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      setErrors(normalizeErrors(error.errors));
      setMessage(error.message || "Unable to save this product.");
      toast.error(error.message || "Unable to save this product.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!initial || busy || !canDelete) return;
    setBusy(true);
    try {
      await request(`admin/products/${initial.id}`, "DELETE");
      toast.success(`Product “${initial.name}” deleted.`);
      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      setMessage(error.message || "Unable to delete this product.");
      toast.error(error.message || "Unable to delete this product.");
      setConfirmDelete(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="ops-form" onSubmit={save} noValidate>
      {message && <p className="ops-notice" role="alert">{message}</p>}
      {!canSave && <p className="ops-notice" role="note">Read only: your role can view this product but cannot edit it.</p>}
      {!categories.length && (
        <p className="ops-notice" role="note">
          Create a managed product category before saving.
          {canViewCategories && <> <Link href="/admin/categories">Open Categories</Link></>}
        </p>
      )}
      <fieldset disabled={!canSave || busy}>
        <section className="ops-card">
          <p className="ops-label">Product content</p>
          <h2>Basic Information</h2>
          <div className="ops-grid">
            <Field label="Product name" name="name" error={errors.name}>
              <input value={form.name} required onChange={(event) => {
                const name = event.target.value;
                set("name", name);
                if (!slugTouched) set("slug", slugify(name));
              }} />
            </Field>
            <Field label="URL slug" name="slug" error={errors.slug} hint={`/products/${form.slug || "product-name"}`}>
              <input value={form.slug} required onChange={(event) => { setSlugTouched(true); set("slug", event.target.value.toLowerCase()); }} />
            </Field>
            <Field label="Category" name="categoryId" error={errors.categoryId} hint="Categories are managed separately and stored as a database relationship.">
              <select value={form.categoryId || ""} required onChange={(event) => set("categoryId", event.target.value)}>
                <option value="">Choose a category</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{`${"  ".repeat(category.depth || 0)}${category.depth ? "└ " : ""}${category.name}`}</option>)}
              </select>
            </Field>
            <Field label="Tagline" name="tagline" error={errors.tagline}><input value={form.tagline} onChange={(event) => set("tagline", event.target.value)} /></Field>
            <Field label="Short description" name="shortDescription" error={errors.shortDescription} hint="Shown beneath the product name in the public navbar’s Products menu." wide><textarea rows={3} value={form.shortDescription} onChange={(event) => set("shortDescription", event.target.value)} /></Field>
            <Field label="Full description" name="description" error={errors.description} wide><textarea rows={8} value={form.description} onChange={(event) => set("description", event.target.value)} /></Field>
            <Field label="Hero title" name="heroTitle" error={errors.heroTitle}><input value={form.heroTitle} onChange={(event) => set("heroTitle", event.target.value)} /></Field>
            <Field label="Hero description" name="heroDescription" error={errors.heroDescription} wide><textarea rows={4} value={form.heroDescription} onChange={(event) => set("heroDescription", event.target.value)} /></Field>
          </div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Images and accessibility</p>
          <h2>Product Images</h2>
          <div className="ops-grid">
            <ImageFields label="hero" image={form.images.hero} onChange={(value) => set("images", { ...form.images, hero: value })} errors={errors} disabled={!canSave || busy} mode={initial?.id ? "edit" : "create"} />
            <ImageFields label="card" image={form.images.card} onChange={(value) => set("images", { ...form.images, card: value })} errors={errors} disabled={!canSave || busy} mode={initial?.id ? "edit" : "create"} />
          </div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Capabilities</p>
          <h2>Features</h2>
          {form.features.map((feature, index) => (
            <div className="ops-repeat" key={`feature-${index}`}>
              <div className="ops-cardhead"><b>Feature {index + 1}</b><button type="button" className="ops-btn ops-danger" onClick={() => set("features", form.features.filter((_, current) => current !== index))}><Trash2 size={14} aria-hidden /> Remove feature</button></div>
              <div className="ops-grid">
                <Field label="Feature title" name={`features.${index}.title`} error={errors[`features.${index}.title`]}><input value={feature.title} onChange={(event) => setFeature(index, "title", event.target.value)} /></Field>
                <Field label="Feature description" name={`features.${index}.description`} error={errors[`features.${index}.description`]} wide><textarea rows={3} value={feature.description} onChange={(event) => setFeature(index, "description", event.target.value)} /></Field>
                <TextList label="Feature details" values={feature.details || []} onChange={(details) => setFeatureDetails(index, details)} error={errors[`features.${index}.details`]} placeholder="Feature detail" />
              </div>
            </div>
          ))}
          {!form.features.length && <p className="ops-empty">No features added.</p>}
          <button type="button" className="ops-btn" onClick={() => set("features", [...form.features, { title: "", description: "", details: [] }])}><Plus size={14} aria-hidden /> Add feature</button>
          <div className="ops-grid ops-feature-lists">
            <TextList label="Highlights" values={form.highlights} onChange={(value) => set("highlights", value)} error={errors.highlights} placeholder="Product highlight" />
          </div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Outcomes and audiences</p>
          <h2>Benefits and Use Cases</h2>
          <div className="ops-grid">
            <TextList label="Benefits" values={form.benefits} onChange={(value) => set("benefits", value)} error={errors.benefits} placeholder="Product benefit" />
            <TextList label="Use cases" values={form.useCases} onChange={(value) => set("useCases", value)} error={errors.useCases} placeholder="Use case" />
            <TextList label="Ideal for" values={form.idealFor} onChange={(value) => set("idealFor", value)} error={errors.idealFor} placeholder="Audience or organisation type" />
          </div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Connections</p>
          <h2>Integrations</h2>
          <div className="ops-grid"><TextList label="Integrations" values={form.integrations} onChange={(value) => set("integrations", value)} error={errors.integrations} placeholder="Integration" /></div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Product relationships</p>
          <h2>Related Products</h2>
          {relatedProducts.length ? (
            <div className="ops-grid">
              {relatedProducts.map((product) => (
                <label className="ops-check" key={product.id}>
                  <input
                    type="checkbox"
                    checked={form.relatedProductIds.includes(product.id)}
                    onChange={(event) => set("relatedProductIds", event.target.checked ? [...form.relatedProductIds, product.id] : form.relatedProductIds.filter((id) => id !== product.id))}
                  />
                  <span>{product.name}<small>/{product.slug} · {product.published ? "Published" : "Draft"}</small></span>
                </label>
              ))}
            </div>
          ) : <p className="ops-empty">There are no other product records yet.</p>}
          {errors.relatedProductIds && <small className="ops-error">{errors.relatedProductIds.join(" ")}</small>}
        </section>

        <section className="ops-card">
          <p className="ops-label">Search visibility</p>
          <h2>SEO Settings</h2>
          <div className="ops-grid">
            <Field label="SEO title" name="seoTitle" error={errors.seoTitle}><input value={form.seoTitle} onChange={(event) => set("seoTitle", event.target.value)} /></Field>
            <Field label="SEO description" name="seoDescription" error={errors.seoDescription} wide><textarea rows={4} value={form.seoDescription} onChange={(event) => set("seoDescription", event.target.value)} /></Field>
            <TextList label="Keywords" values={form.keywords} onChange={(value) => set("keywords", value)} error={errors.keywords} placeholder="Search keyword" />
          </div>
        </section>

        <section className="ops-card">
          <p className="ops-label">Website controls</p>
          <h2>Publishing and Display Settings</h2>
          <div className="ops-grid">
            {canPublish ? (
              <label className="ops-check"><input type="checkbox" checked={Boolean(form.published)} onChange={(event) => set("published", event.target.checked)} /><span>Published<small>Only published products appear on the public website.</small></span></label>
            ) : <p className="ops-weak">Publication status: {form.published ? "Published" : "Draft"}. The product.publish permission is required to change it.</p>}
            <label className="ops-check"><input type="checkbox" checked={Boolean(form.featured)} onChange={(event) => set("featured", event.target.checked)} /><span>Featured<small>Highlights this product in homepage product components that use featured status.</small></span></label>
            <Field label="Display order" name="position" error={errors.position}><input type="number" min="1" value={form.position} onChange={(event) => set("position", Number(event.target.value))} /></Field>
          </div>
        </section>

        <div className="ops-save">
          <button className="ops-btn ops-primary" type="submit" disabled={!canSave || busy || !categories.length}><Save size={15} aria-hidden /> {busy ? "Saving…" : initial ? "Save changes" : "Create product"}</button>
          {initial?.slug && <Link className="ops-btn" href={`/products/${initial.slug}`} target="_blank" rel="noreferrer"><ArrowUpRight size={14} aria-hidden /> Preview</Link>}
          {!categories.length && <small className="ops-error">Create a category before saving.</small>}
          {canDelete && initial && !confirmDelete && <button type="button" className="ops-btn ops-danger" onClick={() => setConfirmDelete(true)}><Trash2 size={14} aria-hidden /> Delete product</button>}
          {confirmDelete && (
            <span className="ops-row-confirm" role="group" aria-label={`Confirm deleting ${initial.name}`}>
              <span>Delete “{initial.name}”?</span>
              <button type="button" className="ops-btn ops-danger" disabled={busy} onClick={remove}>Confirm delete</button>
              <button type="button" className="ops-btn" disabled={busy} onClick={() => setConfirmDelete(false)}><X size={14} aria-hidden /> Cancel</button>
            </span>
          )}
        </div>
      </fieldset>
    </form>
  );
}
