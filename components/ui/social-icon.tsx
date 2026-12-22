import type { ReactNode } from "react";

export default function SocialIcon({ label }: { label: string }) {
  const iconClassName =
    label === "Instagram" || label === "X"
      ? "fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round]"
      : "fill-current";
  const paths: Record<string, ReactNode> = {
    LinkedIn: (
      <path d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8.3 18H5.7V9.6h2.6ZM7 8.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3ZM18.3 18h-2.6v-4.1c0-1 0-2.2-1.4-2.2s-1.6 1.1-1.6 2.1V18h-2.6V9.6h2.5v1.1h.1a2.8 2.8 0 0 1 2.5-1.4c2.7 0 3.2 1.8 3.2 4.1Z" />
    ),
    Facebook: (
      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.6V13h2.7v8h3.2Z" />
    ),
    Instagram: (
      <>
        <rect height="17" rx="5" width="17" x="3.5" y="3.5" strokeWidth="2" />
        <circle cx="12" cy="12" r="4" strokeWidth="2" />
        <circle cx="17.6" cy="6.8" r=".8" fill="currentColor" stroke="none" />
      </>
    ),
    X: (
      <>
        <path d="m5 4 14 16M19 4 5 20" strokeWidth="2" />
      </>
    ),
    YouTube: (
      <>
        <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8A26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8Z" />
        <path d="m10 15 5-3-5-3v6Z" fill="white" stroke="none" />
      </>
    ),
    TikTok: (
      <path d="M19.6 6.3a5.4 5.4 0 0 1-3.8-1.5v8.1a5.4 5.4 0 1 1-5.4-5.4c.4 0 .8 0 1.2.1v3a2.5 2.5 0 1 0 1.7 2.4V2h3a5.4 5.4 0 0 0 3.3 4.3v3.1Z" />
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className={`h-5 w-5 ${iconClassName}`}
      viewBox="0 0 24 24"
    >
      {paths[label] ?? <circle cx="12" cy="12" r="8" />}
    </svg>
  );
}
