"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Upload } from "lucide-react";
import { request } from "./client";
import { toast } from "./toast";
import { binaryRequest } from "./binary";
import Avatar from "./Avatar";

/** Upload through the existing admin image pipeline, then save the returned /media URL on the profile.
 * router.refresh() re-renders the admin layout, so the header avatar updates immediately. */
export default function ProfilePhoto({ user }) {
  const router = useRouter();
  const input = useRef(null);
  const [current, setCurrent] = useState(user.avatarUrl);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(avatarUrl) {
    const { user: saved } = await request("admin/profile", "PATCH", { avatarUrl });
    setCurrent(saved.avatarUrl);
    router.refresh();
  }
  async function choose(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      if (file.size > 8388608) throw new Error("Choose an image under 8 MB.");
      const res = await binaryRequest("/api/v1/admin/images/profile", {
        method: "POST",
        body: file,
        headers: { "Content-Type": file.type },
      });
      await save((await res.json()).url);
      toast.success("Profile photo updated.");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    setBusy(true);
    setError("");
    try {
      await save(null);
      toast.success("Profile photo removed.");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="ops-photo">
      <Avatar user={{ ...user, avatarUrl: current }} size={112} />
      <p>
        {current ? "Shown in the admin header." : "No photo yet. Your initials are shown instead."}
      </p>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        hidden
        onChange={choose}
        aria-label="Choose a profile photo"
      />
      <div className="ops-actions">
        <button
          type="button"
          className="ops-btn ops-primary"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          <Upload size={15} aria-hidden />{" "}
          {busy ? "Saving…" : current ? "Change photo" : "Upload photo"}
        </button>
        {current && (
          <button type="button" className="ops-btn ops-danger" disabled={busy} onClick={remove}>
            <Trash2 size={15} aria-hidden /> Remove
          </button>
        )}
      </div>
      <p>JPG, PNG, WebP or AVIF, up to 8 MB. Cropped to a circle.</p>
      {error && (
        <p className="ops-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
