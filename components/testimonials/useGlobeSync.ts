"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Shared state for globe + slider + cards.
 * - Auto mode: active client advances every `autoMs`, globe keeps revolving.
 * - User mode: starts on any real interaction (select), stops auto-advance,
 *   returns to auto mode after `idleMs` without interaction.
 * Automatic advances NEVER switch to user mode.
 */
export function useGlobeSync(count: number, autoMs = 4000, idleMs = 10000, autoEnabled = true) {
  const [active, setActive] = useState(0);
  const [userMode, setUserMode] = useState(false);
  const [paused, setPaused] = useState(false);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (userMode || paused || !autoEnabled || count < 2) return;
    const id = setInterval(() => setActive((i) => (i + 1) % count), autoMs);
    return () => clearInterval(id);
  }, [userMode, paused, autoEnabled, count, autoMs]);

  const select = useCallback(
    (index: number) => {
      setActive(((index % count) + count) % count); // wraps, so next/prev work
      setUserMode(true);
      if (idleTimer.current) clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => setUserMode(false), idleMs);
    },
    [count, idleMs]
  );

  useEffect(() => () => { if (idleTimer.current) clearTimeout(idleTimer.current); }, []);

  return { active, userMode, select, setPaused };
}
