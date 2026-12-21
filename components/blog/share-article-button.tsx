"use client";

import { useState } from "react";

export default function ShareArticleButton({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  async function shareArticle() {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        setMessage("Shared");
      } else {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage("Could not share this link");
    }

    window.setTimeout(() => setMessage(""), 2200);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[#DCE5F0] bg-white px-3.5 text-sm font-semibold text-[#52647D] transition-colors hover:border-[#AFCFF4] hover:text-[#087BEE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] lg:min-h-10"
        onClick={shareArticle}
        type="button"
      >
        <svg
          aria-hidden="true"
          className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.6]"
          viewBox="0 0 20 20"
        >
          <circle cx="15" cy="4" r="2.2" />
          <circle cx="5" cy="10" r="2.2" />
          <circle cx="15" cy="16" r="2.2" />
          <path d="m7 9 5.9-3.7M7 11l5.9 3.7" />
        </svg>
        Share article
      </button>
      {message && (
        <span aria-live="polite" className="text-xs font-medium text-[#52647D]">
          {message}
        </span>
      )}
    </div>
  );
}
