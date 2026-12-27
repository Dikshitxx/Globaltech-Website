"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { request } from "./client";
import { toast } from "./toast";

export default function TestimonialModerationActions({ testimonial, canReview, canPublish, canEdit }) {
  const router = useRouter();
  const [active, setActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const allowedToFeature = testimonial.status === "APPROVED" && testimonial.active;

  async function act(action, values, success) {
    if (busy) return;
    setBusy(true);
    try {
      await request(`admin/testimonials/${testimonial.id}`, "PATCH", { action, expectedVersion: testimonial.version, ...values });
      toast.success(success);
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Unable to update this testimonial.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-2">
      {testimonial.status === "PENDING" && canReview && (
        <>
          <label className="ops-check"><input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} /><span>Active when approved</span></label>
          <button className="ops-btn ops-primary" type="button" disabled={busy} onClick={() => act("approve", { active }, "Testimonial approved.")}>Approve</button>
          <button className="ops-btn" type="button" disabled={busy} onClick={() => act("reject", {}, "Testimonial rejected.")}>Reject</button>
        </>
      )}
      {testimonial.status === "APPROVED" && canPublish && (
        <>
          <button className="ops-btn" type="button" disabled={busy} onClick={() => act("active", { active: !testimonial.active }, testimonial.active ? "Testimonial deactivated." : "Testimonial activated.")}>{testimonial.active ? "Deactivate" : "Activate"}</button>
          <button className="ops-btn" type="button" disabled={busy || (!testimonial.featured && !allowedToFeature)} onClick={() => act("featured", { featured: !testimonial.featured }, testimonial.featured ? "Removed from homepage." : "Featured on homepage.")}>{testimonial.featured ? "Unfeature" : "Feature"}</button>
        </>
      )}
      {canEdit && <Link className="ops-btn" href={`/admin/testimonials/${testimonial.id}?mode=review`}>Edit content</Link>}
    </div>
  );
}
