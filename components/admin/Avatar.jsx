"use client";
import { useState } from "react";
import { initials } from "@/lib/admin/preferences";

/** Circular profile image, or the user's initials when there is none or it fails to load. */
export default function Avatar({ user, size = 34 }) {
  const [broken, setBroken] = useState("");
  const name = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email;
  const src = user.avatarUrl && broken !== user.avatarUrl ? user.avatarUrl : "";
  return (
    <span className="ops-avatar" style={{ "--size": `${size}px` }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`Profile photo of ${name}`}
          width={size}
          height={size}
          onError={() => setBroken(src)}
        />
      ) : (
        <span role="img" aria-label={`${name} (no profile photo)`}>
          {initials(user)}
        </span>
      )}
    </span>
  );
}
