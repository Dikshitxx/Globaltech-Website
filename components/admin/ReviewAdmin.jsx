"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Check, RotateCcw, Save, Star, Trash2, X } from "lucide-react";
import { request } from "./client";
import { adminReviewEditSchema } from "@/lib/reviews.shared";
import { zodErrors } from "@/lib/site-settings.shared";
import { Field } from "./StaffForms";
import { toast } from "./toast";

/** Approve / reject (with an optional reason the customer sees) / back to pending, and delete. */
export function ReviewActions({ id, status, can, label, after = "refresh", compact = false }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [ask, setAsk] = useState(false);
  async function moderate(next) {
    setBusy(next);
    try {
      await request(`admin/reviews/${id}`, "PATCH", { status: next, rejectReason: next === "REJECTED" ? reason : "" });
      toast.success(
        next === "APPROVED" ? `Approved ${label}. It now shows on the product page.` : next === "REJECTED" ? `Rejected ${label}. It stays hidden.` : `${label} is pending again and hidden.`,
      );
      setRejecting(false);
      setReason("");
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
      await request(`admin/reviews/${id}`, "DELETE");
      toast.success(`Deleted ${label}.`);
      if (after !== "refresh") router.push(after);
      router.refresh();
    } catch (e) {
      toast.error(e.message);
      setBusy("");
      setAsk(false);
    }
  }
  if (rejecting)
    return (
      <span className="ops-review-reject" role="group" aria-label="Reject this review">
        <input
          value={reason}
          maxLength={255}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for the customer (optional)"
          aria-label="Reason for rejecting (shown to the customer)"
        />
        <span className="ops-actions">
          <button type="button" className="ops-btn ops-danger" disabled={Boolean(busy)} onClick={() => moderate("REJECTED")}>
            {busy === "REJECTED" ? "Rejecting…" : "Reject"}
          </button>
          <button type="button" className="ops-btn" disabled={Boolean(busy)} onClick={() => setRejecting(false)}>
            Cancel
          </button>
        </span>
      </span>
    );
  if (ask)
    return (
      <span className="ops-row-confirm" role="group" aria-label="Confirm deleting this review">
        <button type="button" className="ops-btn ops-danger" disabled={Boolean(busy)} onClick={remove}>
          {busy === "delete" ? "Deleting…" : "Delete permanently"}
        </button>
        <button type="button" className="ops-btn" disabled={Boolean(busy)} onClick={() => setAsk(false)}>
          Cancel
        </button>
      </span>
    );
  return (
    <span className="ops-actions">
      {can.moderate && status !== "APPROVED" && (
        <button type="button" className="ops-btn ops-primary" disabled={Boolean(busy)} onClick={() => moderate("APPROVED")}>
          <Check size={14} aria-hidden /> {busy === "APPROVED" ? "Approving…" : "Approve"}
        </button>
      )}
      {can.moderate && status !== "REJECTED" && (
        <button type="button" className="ops-btn" disabled={Boolean(busy)} onClick={() => setRejecting(true)}>
          <X size={14} aria-hidden /> Reject
        </button>
      )}
      {can.moderate && status !== "PENDING" && !compact && (
        <button type="button" className="ops-btn" disabled={Boolean(busy)} onClick={() => moderate("PENDING")}>
          <RotateCcw size={14} aria-hidden /> Back to pending
        </button>
      )}
      {can.delete && (
        <button type="button" className="ops-btn" onClick={() => setAsk(true)} aria-label={`Delete ${label}`}>
          <Trash2 size={14} aria-hidden /> {compact ? "" : "Delete"}
        </button>
      )}
    </span>
  );
}

/** Moderator correction of a review's rating, headline, text and photos. */
export function ReviewEditForm({ review }) {
  const router = useRouter();
  const [form, setForm] = useState({ rating: review.rating, title: review.title, body: review.body, images: review.images });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  async function save(e) {
    e.preventDefault();
    const parsed = adminReviewEditSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(zodErrors(parsed.error));
      toast.error("Check the highlighted fields.");
      return;
    }
    setBusy(true);
    try {
      await request(`admin/reviews/${review.id}`, "PUT", parsed.data);
      setErrors({});
      toast.success("Review saved. Its approval status is unchanged.");
      router.refresh();
    } catch (e2) {
      setErrors(e2.errors || {});
      toast.error(e2.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="ops-form ops-card" onSubmit={save} noValidate>
      <p className="ops-label">Edit review</p>
      <fieldset disabled={busy} className="ops-review-edit">
        <div className="ops-review-stars" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={form.rating === n}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              data-on={n <= form.rating}
              onClick={() => set("rating", n)}
            >
              <Star size={22} aria-hidden />
            </button>
          ))}
        </div>
        <Field label="Headline" name="title" error={errors.title}>
          <input value={form.title} maxLength={120} onChange={(e) => set("title", e.target.value)} />
        </Field>
        <Field label="Review" name="body" error={errors.body}>
          <textarea rows={6} maxLength={2000} value={form.body} onChange={(e) => set("body", e.target.value)} aria-invalid={Boolean(errors.body)} />
        </Field>
        {form.images.length > 0 && (
          <div className="ops-review-photos" aria-label="Photos">
            {form.images.map((src) => (
              <span key={src}>
                <Image src={src} alt="" width={96} height={96} />
                <button type="button" className="ops-btn" onClick={() => set("images", form.images.filter((x) => x !== src))}>
                  <X size={13} aria-hidden /> Remove
                </button>
              </span>
            ))}
          </div>
        )}
      </fieldset>
      <div className="ops-actions">
        <button className="ops-btn ops-primary" disabled={busy}>
          <Save size={14} aria-hidden /> {busy ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
