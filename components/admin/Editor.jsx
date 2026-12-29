"use client";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Save, Trash2, X } from "lucide-react";
import { request } from "./client";
import { toast } from "./toast";
import { resourcePermission } from "@/lib/admin/permissions";
import { useCan } from "./AccessContext";
import { directory, human } from "@/lib/admin/directory";
import { adminPolicy } from "@/lib/admin/policies";
import { binaryRequest } from "./binary";
import CategorySelect from "./CategorySelect";
import RichTextEditor from "./RichTextEditor";
import { descendantIds } from "@/lib/tree";
import { slugify } from "@/lib/slug";

const isLocal = (value) => typeof value === "string" && /^\/(?![\\/])[^\\\s]*$/.test(value);
const number = (value) => (value === "" ? NaN : Number(value));
const defaults = {
  products: {
    name: "",
    slug: "",
    description: "",
    details: "",
    categoryId: "",
    status: "DRAFT",
    seoTitle: "",
    seoDescription: "",
    images: [],
  },
  categories: {
    name: "",
    slug: "",
    code: "",
    description: "",
    image: "",
    banner: "",
    parentId: null,
    visible: true,
    position: 0,
  },
  banners: { title: "", subtitle: "", image: "", href: "/", visible: true, position: 0 },
};

function initialForm(resource, record) {
  if (!record) return structuredClone(defaults[resource]);
  return {
    ...record,
    images: record.images || [],
    description: record.description || "",
    details: record.details || "",
    code: record.code || "",
    image: record.image || "",
    banner: record.banner || "",
    subtitle: record.subtitle || "",
    seoTitle: record.seoTitle || "",
    seoDescription: record.seoDescription || "",
  };
}

function payload(resource, form) {
  if (resource === "products")
    return {
      ...form,
      slug: form.slug || slugify(form.name),
      categoryId: number(form.categoryId),
    };
  if (resource === "categories")
    return {
      ...form,
      slug: form.slug || slugify(form.name),
      code: form.code || null,
      parentId: form.parentId ? Number(form.parentId) : null,
      position: number(form.position),
    };
  return {
    ...form,
    subtitle: form.subtitle || null,
    image: form.image || null,
    position: number(form.position),
  };
}

export default function Editor({ resource, record, categories = [] }) {
  const can = useCan();
  const canSave = can(resourcePermission(resource, record ? "edit" : "create"));
  const canDelete = can(resourcePermission(resource, "delete"));
  const [form, setForm] = useState(() => initialForm(resource, record));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [slugAuto, setSlugAuto] = useState(!record?.slug);
  const router = useRouter();
  const alert = useRef(null);
  const def = directory[resource];
  const blocked = useMemo(
    () => (resource === "categories" && record ? descendantIds(categories, record.id) : new Set()),
    [resource, record, categories],
  );
  const set = (key, value) =>
    setForm((current) => ({
      ...current,
      [key]: typeof value === "function" ? value(current[key]) : value,
    }));

  function show(text, issues = {}) {
    setMessage(text);
    setErrors(issues);
    toast.error(text);
    requestAnimationFrame(() => alert.current?.focus());
  }

  function done(text) {
    toast.success(text);
    router.replace(`/admin/${resource}`);
    router.refresh();
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const body = payload(resource, form);
    const result = adminPolicy(resource).validate(body);
    if (!result.valid) {
      show("Please correct the highlighted fields.", result.errors);
      return;
    }
    setBusy("save");
    setMessage("");
    setErrors({});
    try {
      await request(
        `admin/${resource}${record ? `/${record.id}` : ""}`,
        record ? "PUT" : "POST",
        body,
      );
      done(`${human(def.one)} ${record ? "updated" : "created"} successfully.`);
    } catch (error) {
      show(error.message, error.errors);
    } finally {
      setBusy("");
    }
  }

  async function removeRecord() {
    setBusy("delete");
    try {
      await request(`admin/${resource}/${record.id}`, "DELETE");
      done(`${human(def.one)} ${resource === "products" ? "archived" : "deleted"}.`);
    } catch (error) {
      show(error.message, error.errors);
    } finally {
      setConfirm(false);
      setBusy("");
    }
  }

  async function upload(file, apply) {
    if (!file) return;
    setBusy("upload");
    setMessage("");
    try {
      if (file.size > 8 * 1048576) throw new Error("Choose an image under 8 MB.");
      const response = await binaryRequest(`/api/v1/admin/images/${resource}?mode=${record?.id ? "edit" : "create"}`, {
        method: "POST",
        body: file,
        headers: { "Content-Type": file.type },
      });
      apply((await response.json()).url);
    } catch (error) {
      show(error.message);
    } finally {
      setBusy("");
    }
  }

  const control = (key, label, value, onChange, { type = "text", options, wide = false, hint } = {}) => (
    <label className={wide ? "ops-wide" : ""}>
      {label}
      {options ? (
        <select
          name={key}
          value={value ?? ""}
          aria-invalid={Boolean(errors[key])}
          onChange={(event) => onChange(event.target.value)}
        >
          {options.map(([option, text]) => <option key={option} value={option}>{text}</option>)}
        </select>
      ) : type === "textarea" ? (
        <textarea
          name={key}
          rows={4}
          value={value ?? ""}
          aria-invalid={Boolean(errors[key])}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          name={key}
          type={type}
          min={type === "number" ? 0 : undefined}
          value={value ?? ""}
          aria-invalid={Boolean(errors[key])}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {hint && <small>{hint}</small>}
      {errors[key] && <small className="ops-error">{errors[key].join(" · ")}</small>}
    </label>
  );
  const field = (key, label, options) => control(key, label, form[key], (value) => set(key, value), options);
  const check = (key, label) => (
    <label className="ops-check">
      <input type="checkbox" checked={Boolean(form[key])} onChange={(event) => set(key, event.target.checked)} />
      {label}
    </label>
  );
  const imageField = (key, value, apply, label = "Local image URL") => (
    <>
      {control(key, label, value, apply, { hint: "Use an existing editorial asset or upload an image." })}
      <div className="ops-image-field">
        {isLocal(value) && (
          <div className="ops-media-tile">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" />
            <button type="button" aria-label={`Remove ${label.toLowerCase()}`} onClick={() => apply("")}>
              <X size={13} />
            </button>
          </div>
        )}
        <label className="ops-upload">
          <ImagePlus size={14} /> {value ? "Replace" : "Upload"} image
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={(event) => {
              const file = event.target.files[0];
              event.target.value = "";
              upload(file, apply);
            }}
          />
        </label>
      </div>
    </>
  );

  return (
    <form className="ops-card ops-editor" onSubmit={save} noValidate>
      {message && (
        <div role="alert" tabIndex={-1} ref={alert} className="ops-notice">
          <div>
            <b>{message}</b>
            {Object.keys(errors).length > 0 && (
              <ul>{Object.entries(errors).map(([key, messages]) => <li key={key}>{messages.join(" · ")}</li>)}</ul>
            )}
          </div>
        </div>
      )}
      {!canSave && (
        <p className="ops-notice" role="note">
          Read only: your role can view this {def.one} but not {record ? "change" : "create"} it.
        </p>
      )}
      <fieldset disabled={Boolean(busy) || !canSave}>
        <legend className="ops-label">{def.one} / {record ? `record ${record.id}` : "new record"}</legend>
        <div className="ops-grid">
          {resource === "banners"
            ? field("title", "Title")
            : control("name", "Name", form.name, (value) => {
                set("name", value);
                if (slugAuto) set("slug", slugify(value));
              })}
          {resource !== "banners" &&
            control("slug", "URL slug", form.slug, (value) => {
              setSlugAuto(value === "");
              set("slug", value);
            }, {
              hint: slugAuto
                ? "Follows the name as you type. Edit it to choose your own."
                : "Lowercase words separated by hyphens. Clear it to follow the name again.",
            })}
          {resource === "categories" && (
            <>
              {field("code", "Category code", { hint: "Optional reference code." })}
              <CategorySelect
                label="Parent category"
                name="parentId"
                rows={categories}
                value={form.parentId}
                allowRoot
                exclude={blocked}
                error={errors.parentId}
                onChange={(value) => set("parentId", value)}
              />
              {field("description", "Description", { type: "textarea", wide: true })}
              {imageField("image", form.image, (value) => set("image", value), "Main image")}
              {imageField("banner", form.banner, (value) => set("banner", value), "Banner image")}
              {control("visible", "Status", form.visible ? "1" : "0", (value) => set("visible", value === "1"), {
                options: [["1", "Active (visible on the site)"], ["0", "Hidden"]],
              })}
              {field("position", "Sort position", { type: "number", hint: "Lower positions appear first among siblings." })}
            </>
          )}
          {resource === "products" && (
            <>
              {field("description", "Description", { type: "textarea", wide: true })}
              <RichTextEditor
                label="Product details"
                value={form.details}
                onChange={(value) => set("details", value)}
                error={errors.details}
                disabled={Boolean(busy) || !canSave}
                placeholder="Describe this product and its benefits…"
              />
              <CategorySelect
                label="Category"
                name="categoryId"
                rows={categories}
                value={form.categoryId === "" ? null : form.categoryId}
                error={errors.categoryId}
                onChange={(value) => set("categoryId", value ?? "")}
              />
              {field("status", "Publication status", {
                options: ["DRAFT", "ACTIVE", "ARCHIVED"].map((value) => [value, human(value)]),
              })}
              {field("seoTitle", "SEO title", { wide: true })}
              {field("seoDescription", "SEO description", { wide: true, type: "textarea" })}
            </>
          )}
          {resource === "banners" && (
            <>
              {field("subtitle", "Subtitle")}
              {field("href", "Local destination")}
              {imageField("image", form.image, (value) => set("image", value))}
              {field("position", "Sort position", { type: "number", hint: "Lower positions appear first." })}
              {check("visible", "Visible on the homepage")}
            </>
          )}
        </div>
        {resource === "products" && (
          <div className="ops-subcard">
            <p className="ops-label">Product imagery</p>
            <h3>Main image &amp; gallery ({form.images.length}/12)</h3>
            <p>The first image is used as the main image in product listings. Add alt text for accessibility.</p>
            {form.images.map((image, index) => (
              <div className="ops-repeat" key={index}>
                <div className="ops-cardhead">
                  <b>Image {index + 1}{index === 0 ? " / cover" : ""}</b>
                  <div className="ops-actions">
                    <button type="button" className="ops-btn" disabled={index === 0} onClick={() => set("images", (current) => {
                      const next = [...current];
                      [next[index - 1], next[index]] = [next[index], next[index - 1]];
                      return next;
                    })}><ArrowUp size={14} /></button>
                    <button type="button" className="ops-btn" disabled={index === form.images.length - 1} onClick={() => set("images", (current) => {
                      const next = [...current];
                      [next[index + 1], next[index]] = [next[index], next[index + 1]];
                      return next;
                    })}><ArrowDown size={14} /></button>
                    <button type="button" className="ops-btn" aria-label={`Remove image ${index + 1}`} onClick={() => set("images", (current) => current.filter((_, i) => i !== index))}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                {isLocal(image.url) && (
                  <div className="ops-image-preview" role="img" aria-label={image.alt || "Image preview"} style={{ backgroundImage: `url(${JSON.stringify(image.url)})` }} />
                )}
                <div className="ops-grid">
                  {imageField(`images.${index}.url`, image.url, (value) => set("images", (current) => current.map((item, i) => i === index ? { ...item, url: value } : item)))}
                  {control(`images.${index}.alt`, "Alt text", image.alt, (value) => set("images", (current) => current.map((item, i) => i === index ? { ...item, alt: value } : item)), { wide: true })}
                </div>
              </div>
            ))}
            <button type="button" className="ops-btn" disabled={form.images.length >= 12} onClick={() => set("images", [...form.images, { url: "", alt: "" }])}>
              <Plus size={14} /> Add image
            </button>
          </div>
        )}
        <div className="ops-save">
          {canSave && <button className="ops-btn ops-primary" type="submit"><Save size={16} /> Save {def.one}</button>}
          {record && def.create && canDelete && !confirm && (
            <button className="ops-btn ops-danger" type="button" onClick={() => setConfirm(true)}>
              {resource === "products" ? "Archive" : "Delete"} {def.one}
            </button>
          )}
        </div>
        {confirm && (
          <div className="ops-notice">
            <div>
              <b>{resource === "products" ? "Archive this product?" : `Permanently remove this ${def.one}?`}</b>
              <div className="ops-actions">
                <button className="ops-btn ops-danger" type="button" onClick={removeRecord}>Confirm</button>
                <button className="ops-btn" type="button" onClick={() => setConfirm(false)}>Keep record</button>
              </div>
            </div>
          </div>
        )}
      </fieldset>
      {busy && <p role="status">{busy === "upload" ? "Uploading image…" : "Saving changes…"}</p>}
    </form>
  );
}
