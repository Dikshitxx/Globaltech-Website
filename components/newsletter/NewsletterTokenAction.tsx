"use client";

import { useState } from "react";

export default function NewsletterTokenAction({ action, token }: { action: "confirm" | "unsubscribe"; token: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const confirm = action === "confirm";

  async function submit() {
    if (busy || !token) return;
    setBusy(true);
    setMessage("");
    setError(false);
    try {
      const response = await fetch(`/api/v1/newsletter/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ token }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "The request could not be completed.");
      setMessage(result.message);
    } catch (requestError) {
      setMessage(requestError instanceof Error ? requestError.message : "The request could not be completed.");
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid justify-items-start gap-4">
      {!token && <p className="m-0 text-sm text-red-700" role="alert">This link is missing its token.</p>}
      <button className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#087BEE] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] disabled:cursor-not-allowed disabled:opacity-60" disabled={busy || !token} onClick={submit} type="button">
        {busy ? "Working…" : confirm ? "Confirm subscription" : "Unsubscribe"}
      </button>
      {message && <p className={`m-0 text-sm leading-6 ${error ? "text-red-700" : "text-emerald-700"}`} role={error ? "alert" : "status"}>{message}</p>}
    </div>
  );
}
