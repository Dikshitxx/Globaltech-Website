"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { TOAST_EVENT } from "./toast";

const LIFE = { success: 4500, info: 5000, error: 8000 };
const ICON = { success: CircleCheck, error: CircleAlert, info: Info };
const MAX = 4;

/** Stack of admin toasts. Errors stay longer; hovering or focusing a toast pauses it. */
export default function AdminToaster() {
  const [items, setItems] = useState([]);
  const timers = useRef(new Map());
  const seq = useRef(0);

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setItems((list) => list.filter((t) => t.id !== id));
  }, []);
  const schedule = useCallback(
    (id, ms) => {
      clearTimeout(timers.current.get(id));
      timers.current.set(id, setTimeout(() => dismiss(id), ms));
    },
    [dismiss],
  );

  useEffect(() => {
    const onToast = (event) => {
      const d = event.detail;
      const message = typeof d === "string" ? d : d?.message;
      if (!message) return;
      const tone = (typeof d === "object" && LIFE[d?.tone] && d.tone) || "info";
      const id = ++seq.current;
      setItems((list) => {
        // The same message twice in a row just restarts its timer.
        const same = list.find((t) => t.message === message && t.tone === tone);
        if (same) {
          schedule(same.id, LIFE[tone]);
          return list;
        }
        const next = [...list, { id, message, tone }];
        for (const old of next.slice(0, Math.max(0, next.length - MAX))) clearTimeout(timers.current.get(old.id));
        return next.slice(-MAX);
      });
      schedule(id, LIFE[tone]);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    const all = timers.current;
    return () => {
      window.removeEventListener(TOAST_EVENT, onToast);
      for (const t of all.values()) clearTimeout(t);
      all.clear();
    };
  }, [schedule]);

  return (
    <div className="ops-toasts" aria-live="polite" aria-relevant="additions">
      {items.map((t) => {
        const Icon = ICON[t.tone];
        return (
          <div
            key={t.id}
            className="ops-toast"
            data-tone={t.tone}
            role={t.tone === "error" ? "alert" : "status"}
            onMouseEnter={() => clearTimeout(timers.current.get(t.id))}
            onMouseLeave={() => schedule(t.id, 2500)}
            onFocus={() => clearTimeout(timers.current.get(t.id))}
            onBlur={() => schedule(t.id, 2500)}
          >
            <Icon size={18} aria-hidden="true" />
            <p>{t.message}</p>
            <button type="button" aria-label="Dismiss notification" onClick={() => dismiss(t.id)}>
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
