"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    setError(false);
    try {
      const response = await fetch("/api/v1/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ email }),
      });
      const result = await response.json();
      if (!response.ok) {
        const isRateLimited = response.status === 429;
        throw new Error(isRateLimited ? "Too many attempts. Please wait and try again." : result.message || "We could not process your request.");
      }
      setEmail("");
      setMessage(result.message);
    } catch (requestError) {
      setMessage(requestError instanceof Error ? requestError.message : "We could not process your request.");
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="grid gap-2.5" onSubmit={subscribe}>
      <label className="sr-only" htmlFor="footer-newsletter-email">Email address</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          autoComplete="email"
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-[#334363] bg-[#07112A] px-3 text-sm text-white placeholder:text-[#AEB9CD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7FB0FF]"
          disabled={busy}
          id="footer-newsletter-email"
          maxLength={254}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
          type="email"
          value={email}
        />
        <button className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#087BEE] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0564C7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7FB0FF] disabled:cursor-not-allowed disabled:opacity-60" disabled={busy} type="submit">
          {busy ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      <p className="m-0 text-xs leading-5 text-[#D2D9E8]">
        We&apos;ll ask you to confirm by email. Read our <Link className="underline underline-offset-2 hover:text-white focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7FB0FF]" href="/privacy-policy">Privacy Policy</Link>.
      </p>
      {message && <p className={`m-0 text-xs leading-5 ${error ? "text-[#FFB4B4]" : "text-[#B8F5D0]"}`} role={error ? "alert" : "status"}>{message}</p>}
    </form>
  );
}
