import { HttpError } from "@/lib/api";

export function enforceTestimonialHoneypot(value, enabled) {
  if (enabled && value.trim()) throw new HttpError(400, "Unable to submit this testimonial.");
}
