"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { request } from "./client";
import { toast } from "./toast";
import { ImageField } from "./ContentAdmin";
import { uploadTestimonialImage } from "./binary";
import { Field } from "./StaffForms";

export default function TestimonialContentEditForm({ testimonial }) {
  const router = useRouter();
  const [form, setForm] = useState({
    clientName: testimonial.clientName,
    position: testimonial.position || "",
    company: testimonial.company || "",
    quote: testimonial.quote,
    companyLogo: testimonial.companyLogo || "",
    avatarUrl: testimonial.avatarUrl || "",
  });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState({ avatarUrl: false, companyLogo: false });

  function set(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      await request(`admin/testimonials/${testimonial.id}`, "PATCH", { action: "edit", expectedVersion: testimonial.version, ...form });
      toast.success("Testimonial content saved. Its review and visibility state is unchanged.");
      router.push("/admin/testimonials");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Unable to save testimonial content.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="ops-form" onSubmit={save}>
      <section className="ops-card ops-invoice-stack">
        <p className="ops-label">Testimonial content</p>
        <div className="ops-grid">
          <Field label="Client name" name="clientName"><input value={form.clientName} maxLength={191} required onChange={(event) => set("clientName", event.target.value)} /></Field>
          <Field label="Role or position" name="position"><input value={form.position} maxLength={191} onChange={(event) => set("position", event.target.value)} /></Field>
          <Field label="Company" name="company"><input value={form.company} maxLength={191} onChange={(event) => set("company", event.target.value)} /></Field>
          <Field label="Testimonial" name="quote" wide><textarea value={form.quote} rows={6} maxLength={5000} required onChange={(event) => set("quote", event.target.value)} /></Field>
          <ImageField
            label="Your photo (optional)"
            name="avatarUrl"
            value={form.avatarUrl}
            onChange={(value) => set("avatarUrl", value)}
            disabled={busy}
            accept="image/jpeg,image/png,image/webp"
            uploader={(file) => uploadTestimonialImage(file, "avatar")}
            onBusyChange={(value) => setUploading((current) => ({ ...current, avatarUrl: value }))}
          />
          <ImageField
            label="Company logo (optional)"
            name="companyLogo"
            value={form.companyLogo}
            onChange={(value) => set("companyLogo", value)}
            disabled={busy}
            accept="image/jpeg,image/png,image/webp"
            uploader={(file) => uploadTestimonialImage(file, "companyLogo")}
            onBusyChange={(value) => setUploading((current) => ({ ...current, companyLogo: value }))}
          />
        </div>
      </section>
      <p className="ops-weak">Saving content does not change approval, active, or featured state.</p>
      <div className="ops-save"><button className="ops-btn ops-primary" type="submit" disabled={busy || uploading.avatarUrl || uploading.companyLogo}>{busy ? "Saving…" : uploading.avatarUrl || uploading.companyLogo ? "Uploading image…" : "Save content"}</button></div>
    </form>
  );
}
