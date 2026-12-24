"use client";

import { useEffect } from "react";
import { refreshAhead } from "./client";

// Access cookies last 15 minutes; renew well before that while an admin tab is in use.
const RENEW_EVERY = 10 * 60 * 1000;
const CHECK_EVERY = 60 * 1000;

/** Keeps the admin session alive between page navigations. All tabs share the cookies, so the
 * cross-tab lock plus the shared "last renewed" time means only one tab rotates per window. */
export default function SessionKeeper() {
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") refreshAhead(RENEW_EVERY).catch(() => {});
    };
    // On load the age of the current access cookie is unknown unless a tab recorded it.
    tick();
    const timer = setInterval(tick, CHECK_EVERY);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("focus", tick);
    };
  }, []);
  return null;
}
