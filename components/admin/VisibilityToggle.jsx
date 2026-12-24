"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { request } from "./client";
import { toast } from "./toast";

export default function VisibilityToggle({ endpoint, name, active, noun, canChange }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  if (!canChange) return null;

  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      await request(endpoint, "PATCH", { active: !active });
      toast.success(`${name} ${active ? "hidden" : "shown"}.`);
      router.refresh();
    } catch (error) {
      toast.error(error.message || `Unable to change ${noun} visibility.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className="ops-btn"
      aria-label={`${active ? "Hide" : "Show"} ${noun}: ${name}`}
      disabled={busy}
      onClick={toggle}
    >
      {active ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
      {busy ? "Saving…" : active ? "Hide" : "Show"}
    </button>
  );
}
