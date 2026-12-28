"use client";
import { renewSession } from "./client";

/** Reuse cookie/session rotation for binary uploads and protected attachments. */
export async function binaryRequest(url, options = {}) {
  const run = () => fetch(url, { cache: "no-store", credentials: "same-origin", ...options });
  let res = await run();
  if (res.status === 401 && (await renewSession())) res = await run();
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.summary?.join(" · ") || data.message || "Transfer failed. Try again.");
  }
  return res;
}
export async function download(url, name, options) {
  const response = await binaryRequest(url, options),
    blob = await response.blob(),
    src = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = src;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(src), 10000);
}

/** Upload one still image through the shared admin image endpoint; resolves its /media URL.
 * Same limits as every admin editor: JPG, PNG, WebP or AVIF, 8 MB, re-encoded server side. */
export async function uploadImage(file, endpoint = "/api/v1/admin/images") {
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type))
    throw new Error("Use a JPG, PNG, WebP or AVIF image.");
  if (file.size > 8388608) throw new Error("Choose an image under 8 MB.");
  const res = await binaryRequest(endpoint, {
    method: "POST",
    body: file,
    headers: { "Content-Type": file.type },
  });
  return (await res.json()).url;
}

/** Upload a testimonial photo or company logo with its stricter public submission limits. */
export async function uploadTestimonialImage(file, field, creating = false) {
  if (!["avatar", "companyLogo"].includes(field)) throw new Error("Choose a personal photo or company logo.");
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Use a JPEG, PNG or WebP image.");
  if (file.size > 2 * 1024 * 1024) throw new Error("Choose an image no larger than 2 MB.");
  const query = new URLSearchParams({ field, mode: creating ? "create" : "edit" });
  const res = await binaryRequest(`/api/v1/admin/testimonials/images?${query}`, {
    method: "POST",
    body: file,
    headers: { "Content-Type": file.type },
  });
  return (await res.json()).url;
}
