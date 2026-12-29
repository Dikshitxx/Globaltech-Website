"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Eye, EyeOff, Mail, MailOpen, Pencil, Save, Send, Trash2, Upload, X } from "lucide-react";
import { request } from "./client";
import { BLOG_LISTING_PATH, blogArticlePath } from "@/lib/blog-routes";
import { blogCategorySchema, blogPostSchema, blogTagSchema, faqSchema, pageSchema, systemPageSchema } from "@/lib/content.shared";
import { slugify } from "@/lib/slug";
import { zodErrors } from "@/lib/site-settings.shared";
import { uploadImage } from "./binary";
import RichTextEditor from "./RichTextEditor";
import { Field } from "./StaffForms";
import { toast } from "./toast";

/* ---------- shared form state ---------- */
function useContentForm(initial) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState("");
  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  };
  const err = (key) => errors[key];
  const bind = (key, extra = {}) => ({
    name: key,
    value: form[key] ?? "",
    "aria-invalid": Boolean(errors[key]?.length),
    "aria-describedby": errors[key]?.length ? `err-${key}` : undefined,
    onChange: (e) => set(key, e.target.value),
    ...extra,
  });
  function validate(schema, value) {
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
  return { form, setForm, set, err, bind, validate, run, busy };
}

const Check = ({ label, checked, onChange, hint, disabled }) => (
  <label className="ops-check">
    <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
    <span>
      {label}
      {hint && <small>{hint}</small>}
    </span>
  </label>
);

const blankToNull = (v) => (v === "" || v === undefined ? null : v);

/* ---------- table row actions ---------- */
/**
 * Publish toggle, reorder, edit and two-step delete for one content row. Buttons the account
 * can't use are hidden; the API checks every permission again.
 */
export function RowActions({ endpoint, name, published, canPublish, editHref, canDelete, move, canMove, deleteNote }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [ask, setAsk] = useState(false);
  async function act(kind, method, body, success) {
    setBusy(kind);
    try {
      await request(endpoint, method, body);
      toast.success(success);
      router.refresh();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy("");
      setAsk(false);
    }
  }
  if (ask)
    return (
      <span className="ops-row-confirm" role="group" aria-label={`Confirm deleting ${name}`}>
        <button type="button" className="ops-btn ops-danger" disabled={Boolean(busy)} onClick={() => act("delete", "DELETE", undefined, `“${name}” deleted.`)}>
          {busy === "delete" ? "Deleting…" : deleteNote || "Delete"}
        </button>
        <button type="button" className="ops-btn" disabled={Boolean(busy)} onClick={() => setAsk(false)}>
          Cancel
        </button>
      </span>
    );
  return (
    <span className="ops-actions">
      {canMove && move && (
        <>
          <button type="button" className="ops-btn" title="Move up" aria-label={`Move ${name} up`} disabled={Boolean(busy) || !move.up} onClick={() => act("up", "PATCH", { move: "up" }, `“${name}” moved up.`)}>
            <ArrowUp size={14} aria-hidden />
          </button>
          <button type="button" className="ops-btn" title="Move down" aria-label={`Move ${name} down`} disabled={Boolean(busy) || !move.down} onClick={() => act("down", "PATCH", { move: "down" }, `“${name}” moved down.`)}>
            <ArrowDown size={14} aria-hidden />
          </button>
        </>
      )}
      {canPublish && (
        <button
          type="button"
          className="ops-btn"
          disabled={Boolean(busy)}
          onClick={() => act("publish", "PATCH", { published: !published }, published ? `“${name}” unpublished. It's hidden from the website.` : `“${name}” published.`)}
        >
          {published ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />} {busy === "publish" ? "Saving…" : published ? "Unpublish" : "Publish"}
        </button>
      )}
      {editHref && (
        <Link className="ops-btn" href={editHref}>
          <Pencil size={14} aria-hidden /> Edit
        </Link>
      )}
      {canDelete && (
        <button type="button" className="ops-btn" title="Delete" aria-label={`Delete ${name}`} onClick={() => setAsk(true)}>
          <Trash2 size={14} aria-hidden />
        </button>
      )}
    </span>
  );
}

/* ---------- image picker ---------- */
export function ImageField({ label, name, value, onChange, error, hint, disabled, onBusyChange, uploader = uploadImage, accept = "image/jpeg,image/png,image/webp,image/avif" }) {
  const [busy, setBusy] = useState(false);
  async function choose(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    onBusyChange?.(true);
    try {
      onChange(await uploader(file));
      toast.info("Image uploaded. Save to keep it.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }
  return (
    <div className="ops-wide">
      <span className="ops-rich-label">{label}</span>
      <div className="ops-image-pick">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" />
        ) : null}
        <div className="ops-actions">
          <label className="ops-btn" aria-disabled={disabled || busy}>
            <Upload size={15} aria-hidden /> {busy ? "Uploading…" : value ? "Change image" : "Upload image"}
            <input type="file" accept={accept} hidden disabled={disabled || busy} onChange={choose} />
          </label>
          {value && (
            <button type="button" className="ops-btn ops-danger" disabled={disabled || busy} onClick={() => onChange("")}>
              <X size={15} aria-hidden /> Remove
            </button>
          )}
        </div>
      </div>
      {hint && <small>{hint}</small>}
      {error?.length > 0 && (
        <small className="ops-error" id={`err-${name}`} role="alert">
          {error.join(" ")}
        </small>
      )}
    </div>
  );
}

/* ---------- SEO ---------- */
function SeoFields({ form, set, bind, err, path, fallbackTitle, fallbackDescription, disabled, uploadModule, uploadMode }) {
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const title = form.metaTitle || fallbackTitle || "Page title";
  const description = form.metaDescription || fallbackDescription || "Add a meta description so search results show a useful summary.";
  return (
    <section className="ops-card">
      <p className="ops-label">Search & social (SEO)</p>
      <div className="ops-grid">
        <Field label={`Meta title (${(form.metaTitle || "").length}/70)`} name="metaTitle" error={err("metaTitle")} hint="Empty = the title above.">
          <input {...bind("metaTitle")} maxLength={70} />
        </Field>
        <Field label="Meta keywords" name="metaKeywords" error={err("metaKeywords")} hint="Comma separated.">
          <input {...bind("metaKeywords")} maxLength={255} />
        </Field>
        <Field label={`Meta description (${(form.metaDescription || "").length}/170)`} name="metaDescription" wide error={err("metaDescription")}>
          <textarea {...bind("metaDescription")} rows={2} maxLength={170} />
        </Field>
        <ImageField
          label="Social share image (OG image)"
          name="ogImage"
          value={form.ogImage}
          onChange={(v) => set("ogImage", v)}
          error={err("ogImage")}
          hint="Shown when the link is shared. 1200 × 630 px works best."
          disabled={disabled}
          uploader={(file) => uploadImage(file, `/api/v1/admin/images/${uploadModule}?mode=${uploadMode}`)}
        />
        <div className="ops-wide ops-seo-preview" aria-label="Search result preview">
          <small>
            {origin}
            {path}
          </small>
          <b>{title}</b>
          <span>{description}</span>
        </div>
      </div>
    </section>
  );
}

const seoValues = (f) => ({
  metaTitle: blankToNull(f.metaTitle),
  metaDescription: blankToNull(f.metaDescription),
  metaKeywords: blankToNull(f.metaKeywords),
  ogImage: blankToNull(f.ogImage),
});

/* ---------- Pages ---------- */
export function PageForm({ initial, id, kind = "CUSTOM", canSave, canPublish }) {
  const router = useRouter();
  const system = kind !== "CUSTOM";
  const { form, set, err, bind, validate, run, busy } = useContentForm(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const path = system ? { BLOG: BLOG_LISTING_PATH, CONTACT: "/contact", FAQ: "/faq" }[kind] : `/${form.slug || slugify(form.title) || "your-page"}`;
  async function save(e) {
    e.preventDefault();
    const values = {
      title: form.title,
      content: form.content || "",
      published: Boolean(form.published),
      showInFooter: Boolean(form.showInFooter),
      ...(form.position !== "" && form.position !== undefined ? { position: form.position } : {}),
      ...(system ? {} : { slug: form.slug || undefined }),
      ...seoValues(form),
    };
    const data = validate(system ? systemPageSchema : pageSchema, values);
    if (!data) return;
    const saved = await run("save", () => request(id ? `admin/pages/${id}` : "admin/pages", id ? "PUT" : "POST", data));
    if (saved) {
      toast.success(`Page “${data.title}” ${id ? "updated" : "created"}${data.published ? "" : " as a draft"}.`);
      router.push("/admin/pages");
      router.refresh();
    }
  }
  return (
    <form className="ops-form" onSubmit={save} noValidate>
      <fieldset disabled={!canSave || Boolean(busy)} className="ops-invoice-stack">
        <section className="ops-card">
          <p className="ops-label">Page</p>
          <div className="ops-grid">
            <Field label="Title" name="title" error={err("title")}>
              <input
                {...bind("title")}
                maxLength={120}
                required
                onChange={(e) => {
                  set("title", e.target.value);
                  if (!slugTouched && !system) set("slug", slugify(e.target.value));
                }}
              />
            </Field>
            <Field label="URL slug" name="slug" error={err("slug")} hint={system ? "Built-in page: its address can't change." : `Address: ${path}`}>
              <input
                {...bind("slug")}
                maxLength={120}
                disabled={system}
                value={system ? path.slice(1) : (form.slug ?? "")}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value.toLowerCase());
                }}
              />
            </Field>
            <RichTextEditor
              label={system ? "Introduction (shown above the page content)" : "Content"}
              value={form.content}
              onChange={(html) => set("content", html)}
              error={err("content")}
              disabled={!canSave}
            />
          </div>
        </section>
        <section className="ops-card">
          <p className="ops-label">Visibility</p>
          <div className="ops-grid">
            <Check
              label="Published"
              hint={canPublish ? "Unpublished pages return “not found” and are hidden from the footer." : "You can't publish or unpublish pages."}
              checked={Boolean(form.published)}
              disabled={!canPublish}
              onChange={(v) => set("published", v)}
            />
            <Check label="Show in the website footer" checked={Boolean(form.showInFooter)} onChange={(v) => set("showInFooter", v)} />
            <Field label="Display order" name="position" error={err("position")} hint="Lower numbers come first in the footer.">
              <input {...bind("position")} type="number" min={0} max={100000} />
            </Field>
          </div>
        </section>
        <SeoFields form={form} set={set} bind={bind} err={err} path={path} fallbackTitle={form.title} disabled={!canSave} uploadModule="pages" uploadMode={id ? "edit" : "create"} />
      </fieldset>
      {canSave && (
        <div className="ops-save">
          <button className="ops-btn ops-primary" disabled={Boolean(busy)}>
            <Save size={16} aria-hidden /> {busy ? "Saving…" : id ? "Save page" : "Create page"}
          </button>
        </div>
      )}
    </form>
  );
}

/* ---------- Blog posts ---------- */
const localDateTime = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export function PostForm({ initial, id, categories, canSave, canPublish }) {
  const router = useRouter();
  const { form, set, err, bind, validate, run, busy } = useContentForm({
    ...initial,
    publishedAt: localDateTime(initial.publishedAt),
    tags: (initial.tags || []).join(", "),
    categoryId: initial.categoryId ?? "",
  });
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  async function save(e) {
    e.preventDefault();
    const values = {
      title: form.title,
      slug: form.slug || undefined,
      excerpt: blankToNull(form.excerpt),
      content: form.content || "",
      featuredImage: blankToNull(form.featuredImage),
      featuredImageAlt: form.featuredImageAlt || "",
      featured: Boolean(form.featured),
      published: Boolean(form.published),
      publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : null,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      tags: String(form.tags || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      ...seoValues(form),
    };
    const data = validate(blogPostSchema, values);
    if (!data) return;
    const saved = await run("save", () => request(id ? `admin/blog/${id}` : "admin/blog", id ? "PUT" : "POST", data));
    if (saved) {
      toast.success(`Post “${data.title}” ${id ? "updated" : "created"}${data.published ? "" : " as a draft"}.`);
      router.push("/admin/blog");
      router.refresh();
    }
  }
  const plain = String(form.content || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return (
    <form className="ops-form" onSubmit={save} noValidate>
      <fieldset disabled={!canSave || Boolean(busy)} className="ops-invoice-stack">
        <section className="ops-card">
          <p className="ops-label">Post</p>
          <div className="ops-grid">
            <Field label="Title" name="title" error={err("title")}>
              <input
                {...bind("title")}
                maxLength={160}
                required
                onChange={(e) => {
                  set("title", e.target.value);
                  if (!slugTouched) set("slug", slugify(e.target.value));
                }}
              />
            </Field>
            <Field label="URL slug" name="slug" error={err("slug")} hint={`Address: ${blogArticlePath(form.slug || "…")}`}>
              <input
                {...bind("slug")}
                maxLength={180}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value.toLowerCase());
                }}
              />
            </Field>
            <Field label={`Excerpt (${(form.excerpt || "").length}/300)`} name="excerpt" wide error={err("excerpt")} hint="Shown on the blog list. Empty = the start of the post.">
              <textarea {...bind("excerpt")} rows={2} maxLength={300} />
            </Field>
            <RichTextEditor
              label="Content"
              value={form.content}
              onChange={(html) => set("content", html)}
              error={err("content")}
              disabled={!canSave}
              hint="Use headings, emphasis, lists, links, tables and uploaded inline images. Maximum 16,000 characters."
              imageUploader={(file) => uploadImage(file, `/api/v1/admin/images/blog?mode=${id ? "edit" : "create"}`)}
            />
            <ImageField
              label="Featured image"
              name="featuredImage"
              value={form.featuredImage}
              onChange={(v) => set("featuredImage", v)}
              error={err("featuredImage")}
              hint="Shown on the blog list and at the top of the post."
              disabled={!canSave}
              uploader={(file) => uploadImage(file, `/api/v1/admin/images/blog?mode=${id ? "edit" : "create"}`)}
            />
            <Field label="Featured image description" name="featuredImageAlt" error={err("featuredImageAlt")} hint="Describe the featured image for screen readers.">
              <input {...bind("featuredImageAlt")} maxLength={255} />
            </Field>
          </div>
        </section>
        <section className="ops-card">
          <p className="ops-label">Organise & publish</p>
          <div className="ops-grid">
            <Field label="Category" name="categoryId" error={err("categoryId")} hint={categories.length ? "" : "Create categories under Categories & tags."}>
              <select {...bind("categoryId")}>
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Tags" name="tags" error={err("tags")} hint="Comma separated. New tags are created automatically.">
              <input {...bind("tags")} maxLength={1200} placeholder="streetwear, drops" />
            </Field>
            <Check
              label="Published"
              hint={canPublish ? "Drafts are visible only in the admin." : "You can save drafts, but not publish or unpublish."}
              checked={Boolean(form.published)}
              disabled={!canPublish}
              onChange={(v) => set("published", v)}
            />
            <Check
              label="Featured article"
              hint="Show this article in the featured position on the insights page."
              checked={Boolean(form.featured)}
              disabled={!canSave}
              onChange={(v) => set("featured", v)}
            />
            <Field label="Publish date" name="publishedAt" error={err("publishedAt")} hint={canPublish ? "Empty = when first published. A future date schedules the post." : "Only staff with publish permission can change the publish time."}>
              <input {...bind("publishedAt")} type="datetime-local" disabled={!canPublish} />
            </Field>
          </div>
        </section>
        <SeoFields
          form={form}
          set={set}
          bind={bind}
          err={err}
          path={blogArticlePath(form.slug || "…")}
          fallbackTitle={form.title}
          fallbackDescription={form.excerpt || plain.slice(0, 160)}
          disabled={!canSave}
          uploadModule="blog"
          uploadMode={id ? "edit" : "create"}
        />
      </fieldset>
      {canSave && (
        <div className="ops-save">
          <button className="ops-btn ops-primary" disabled={Boolean(busy)}>
            <Save size={16} aria-hidden /> {busy ? "Saving…" : id ? "Save post" : form.published ? "Publish post" : "Save draft"}
          </button>
        </div>
      )}
    </form>
  );
}

/* ---------- Blog categories & tags ---------- */
export function TaxonomyManager({ kind, rows, canEdit }) {
  const router = useRouter();
  const categories = kind === "categories";
  const empty = categories ? { name: "", slug: "", description: "", position: "" } : { name: "", slug: "" };
  const { form, setForm, set, err, bind, validate, run, busy } = useContentForm(empty);
  const [editing, setEditing] = useState(null);
  const one = categories ? "Category" : "Tag";
  function edit(row) {
    setEditing(row.id);
    setForm(categories ? { name: row.name, slug: row.slug, description: row.description || "", position: row.position ?? "" } : { name: row.name, slug: row.slug });
  }
  function reset() {
    setEditing(null);
    setForm(empty);
  }
  async function save(e) {
    e.preventDefault();
    const values = categories
      ? { name: form.name, slug: form.slug || undefined, description: blankToNull(form.description), ...(form.position !== "" ? { position: form.position } : {}) }
      : { name: form.name, slug: form.slug || undefined };
    const data = validate(categories ? blogCategorySchema : blogTagSchema, values);
    if (!data) return;
    const path = `admin/blog/${kind}${editing ? `/${editing}` : ""}`;
    const saved = await run("save", () => request(path, editing ? "PUT" : "POST", data));
    if (saved) {
      toast.success(`${one} “${data.name}” ${editing ? "updated" : "created"}.`);
      reset();
      router.refresh();
    }
  }
  return (
    <section className="ops-card">
      <p className="ops-label">{categories ? "Categories" : "Tags"}</p>
      {canEdit && (
        <form className="ops-form" onSubmit={save} noValidate>
          <div className="ops-grid">
            <Field label={`${one} name`} name="name" error={err("name")}>
              <input {...bind("name")} maxLength={categories ? 80 : 60} onChange={(e) => { set("name", e.target.value); if (!editing) set("slug", slugify(e.target.value)); }} />
            </Field>
            <Field label="Slug" name="slug" error={err("slug")}>
              <input {...bind("slug")} maxLength={categories ? 100 : 80} />
            </Field>
            {categories && (
              <Field label="Description" name="description" wide error={err("description")}>
                <input {...bind("description")} maxLength={300} />
              </Field>
            )}
          </div>
          <div className="ops-actions">
            <button className="ops-btn ops-primary" disabled={Boolean(busy)}>
              <Save size={15} aria-hidden /> {busy ? "Saving…" : editing ? `Save ${one.toLowerCase()}` : `Add ${one.toLowerCase()}`}
            </button>
            {editing && (
              <button type="button" className="ops-btn" onClick={reset}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
      {rows.length ? (
        <div className="ops-scroll" tabIndex={0} role="region" aria-label={categories ? "Categories" : "Tags"}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Posts</th>
                {canEdit && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td data-label="Name">
                    <span className="ops-content-title">
                      {r.name}
                      <small>/{categories ? "blog/category" : "blog/tag"}/{r.slug}</small>
                    </span>
                  </td>
                  <td data-label="Posts">{r._count.posts}</td>
                  {canEdit && (
                    <td>
                      <span className="ops-actions">
                        <button type="button" className="ops-btn" onClick={() => edit(r)}>
                          <Pencil size={14} aria-hidden /> Edit
                        </button>
                        <RowActions
                          endpoint={`admin/blog/${kind}/${r.id}`}
                          name={r.name}
                          canDelete
                          deleteNote={categories && r._count.posts ? `Delete (${r._count.posts} posts become uncategorised)` : undefined}
                        />
                      </span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="ops-empty">{categories ? "No categories yet." : "No tags yet. Tags are also created when you save a post."}</p>
      )}
    </section>
  );
}

/* ---------- FAQs ---------- */
export function FaqForm({ initial, id, canSave, canPublish }) {
  const router = useRouter();
  const { form, set, err, bind, validate, run, busy } = useContentForm(initial);
  async function save(e) {
    e.preventDefault();
    const data = validate(faqSchema, {
      question: form.question,
      answer: form.answer || "",
      category: form.category,
      featured: Boolean(form.featured),
      published: Boolean(form.published),
    });
    if (!data) return;
    const saved = await run("save", () => request(id ? `admin/faqs/${id}` : "admin/faqs", id ? "PUT" : "POST", data));
    if (saved) {
      toast.success(`FAQ ${id ? "updated" : "added"}${data.published ? "" : " (unpublished)"}.`);
      router.push("/admin/faqs");
      router.refresh();
    }
  }
  return (
    <form className="ops-form" onSubmit={save} noValidate>
      <fieldset disabled={!canSave || Boolean(busy)} className="ops-invoice-stack">
        <section className="ops-card">
          <p className="ops-label">Question & answer</p>
          <div className="ops-grid">
            <Field label="Question" name="question" wide error={err("question")}>
              <input {...bind("question")} maxLength={300} required />
            </Field>
            <Field label="Category" name="category" error={err("category")} hint="Use an existing category or enter a new one.">
              <input {...bind("category")} maxLength={80} list="faq-category-options" required />
              <datalist id="faq-category-options">
                {["General", "Services", "Development", "Pricing", "Support"].map((category) => <option key={category} value={category} />)}
              </datalist>
            </Field>
            <RichTextEditor label="Answer" value={form.answer} onChange={(html) => set("answer", html)} error={err("answer")} disabled={!canSave} />
            <Check label="Show this answer on the homepage and featured FAQ lists" checked={Boolean(form.featured)} disabled={!canSave} onChange={(v) => set("featured", v)} />
            <Check
              label="Published"
              hint={canPublish ? "Unpublished FAQs are hidden from the FAQ page." : "You can't publish or unpublish FAQs."}
              checked={Boolean(form.published)}
              disabled={!canPublish}
              onChange={(v) => set("published", v)}
            />
          </div>
        </section>
      </fieldset>
      {canSave && (
        <div className="ops-save">
          <button className="ops-btn ops-primary" disabled={Boolean(busy)}>
            <Save size={16} aria-hidden /> {busy ? "Saving…" : id ? "Save FAQ" : "Add FAQ"}
          </button>
        </div>
      )}
    </form>
  );
}

/* ---------- Contact messages ---------- */
export function MessageActions({ id, read, canDelete, subject }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [ask, setAsk] = useState(false);
  async function toggle() {
    setBusy("read");
    try {
      await request(`admin/messages/${id}`, "PATCH", { read: !read });
      toast.success(read ? "Marked as unread." : "Marked as read.");
      router.refresh();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy("");
    }
  }
  async function remove() {
    setBusy("delete");
    try {
      await request(`admin/messages/${id}`, "DELETE");
      toast.success(`Message “${subject}” deleted.`);
      router.push("/admin/messages");
      router.refresh();
    } catch (e) {
      toast.error(e.message);
      setBusy("");
      setAsk(false);
    }
  }
  return (
    <span className="ops-actions">
      <button type="button" className="ops-btn" disabled={Boolean(busy)} onClick={toggle}>
        {read ? <Mail size={14} aria-hidden /> : <MailOpen size={14} aria-hidden />} {read ? "Mark unread" : "Mark read"}
      </button>
      {canDelete &&
        (ask ? (
          <span className="ops-row-confirm" role="group" aria-label="Confirm deleting this message">
            <button type="button" className="ops-btn ops-danger" disabled={Boolean(busy)} onClick={remove}>
              {busy === "delete" ? "Deleting…" : "Delete permanently"}
            </button>
            <button type="button" className="ops-btn" disabled={Boolean(busy)} onClick={() => setAsk(false)}>
              Cancel
            </button>
          </span>
        ) : (
          <button type="button" className="ops-btn" onClick={() => setAsk(true)}>
            <Trash2 size={14} aria-hidden /> Delete
          </button>
        ))}
    </span>
  );
}

export function ReplyForm({ id, subject, to }) {
  const router = useRouter();
  const { form, setForm, err, bind, run, busy } = useContentForm({ subject: /^re:/i.test(subject) ? subject : `Re: ${subject}`.slice(0, 150), message: "" });
  async function send(e) {
    e.preventDefault();
    if (form.message.trim().length < 2) {
      toast.error("Write a reply first.");
      return;
    }
    const sent = await run("send", () => request(`admin/messages/${id}/reply`, "POST", { subject: form.subject, message: form.message }));
    if (sent) {
      toast.success(`Reply sent to ${to}.`);
      setForm((f) => ({ ...f, message: "" }));
      router.refresh();
    }
  }
  return (
    <form className="ops-form" onSubmit={send} noValidate>
      <fieldset disabled={Boolean(busy)} className="ops-grid">
        <Field label="Subject" name="subject" wide error={err("subject")}>
          <input {...bind("subject")} maxLength={150} />
        </Field>
        <Field label={`Reply to ${to}`} name="message" wide error={err("message")} hint="Sent as plain text, with their message quoted below.">
          <textarea {...bind("message")} rows={7} maxLength={10000} />
        </Field>
      </fieldset>
      <div className="ops-save">
        <button className="ops-btn ops-primary" disabled={Boolean(busy)}>
          <Send size={15} aria-hidden /> {busy ? "Sending…" : "Send reply"}
        </button>
      </div>
    </form>
  );
}
