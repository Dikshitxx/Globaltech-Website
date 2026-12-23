"use client";
// Admin toast notices. `toast.success("Saved.")`, `toast.error(e.message)`.
// Rendered by <AdminToaster /> in the admin frame; the frame persists across
// client navigation, so a toast raised just before router.push still shows.
// Uses the same event as the storefront `notify()`, so older calls keep working.
export const TOAST_EVENT = "glitch:notice";

function emit(message, tone) {
  if (typeof window === "undefined" || !message) return;
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: { message: String(message), tone } }));
}

export const toast = {
  success: (message) => emit(message, "success"),
  error: (message) => emit(message || "Something went wrong. Try again.", "error"),
  info: (message) => emit(message, "info"),
};
