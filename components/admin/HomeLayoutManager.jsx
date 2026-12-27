"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ExternalLink, GripVertical, Lock, RotateCcw, Save } from "lucide-react";
import { request } from "./client";
import { toast } from "./toast";

const strip = (items) => items.map(({ key, visible, title, kind }) => ({ key, visible, ...(kind === "fixed" ? { title } : {}) }));
const same = (a, b) => JSON.stringify(strip(a)) === JSON.stringify(strip(b));
const move = (list, from, to) => {
  const next = [...list];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
};

/**
 * Homepage Layout Manager: drag rows by the handle (mouse, pen or touch), or focus a handle and
 * use the arrow keys, or the move buttons. Nothing changes on the storefront until Save.
 * @param {{initial: object[], canEdit: boolean}} props
 */
export default function HomeLayoutManager({ initial, canEdit }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [items, setItems] = useState(initial);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [dragKey, setDragKey] = useState(null);
  const [announce, setAnnounce] = useState("");
  const rows = useRef(new Map());
  const dirty = !same(items, saved);

  // Unsaved changes: ask before leaving the page.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const name = (item) => (item.kind === "fixed" ? item.title || item.label : item.title);
  const shift = (from, to, focus = false) => {
    if (to < 0 || to >= items.length || from === to) return;
    const item = items[from];
    setItems(move(items, from, to));
    setAnnounce(`${name(item)} moved to position ${to + 1} of ${items.length}.`);
    if (focus) requestAnimationFrame(() => rows.current.get(item.key)?.querySelector(".ops-layout-handle")?.focus());
  };
  const dropMessage = (key) => {
    const at = items.findIndex((i) => i.key === key);
    return at < 0 ? "" : `${name(items[at])} dropped at position ${at + 1} of ${items.length}.`;
  };
  const update = (key, part) => setItems((list) => list.map((i) => (i.key === key ? { ...i, ...part } : i)));

  /** Pointer drag: the row follows the pointer by swapping with a neighbour once the pointer
   * passes that neighbour's middle, so the list itself shows where the row will land. */
  function startDrag(e, key) {
    if (!canEdit || busy || e.button > 0) return;
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    setDragKey(key);
    const onMove = (ev) => {
      setItems((list) => {
        const from = list.findIndex((i) => i.key === key);
        const above = list[from - 1] && rows.current.get(list[from - 1].key)?.getBoundingClientRect();
        const below = list[from + 1] && rows.current.get(list[from + 1].key)?.getBoundingClientRect();
        if (above && ev.clientY < above.top + above.height / 2) return move(list, from, from - 1);
        if (below && ev.clientY > below.top + below.height / 2) return move(list, from, from + 1);
        return list;
      });
      // Keep the dragged row reachable on long lists and small screens.
      if (ev.clientY < 70) window.scrollBy(0, -12);
      else if (ev.clientY > window.innerHeight - 70) window.scrollBy(0, 12);
    };
    const onEnd = () => {
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onEnd);
      handle.removeEventListener("pointercancel", onEnd);
      setDragKey(null);
      setAnnounce({ dropped: key });
    };
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onEnd);
    handle.addEventListener("pointercancel", onEnd);
  }

  async function save() {
    const blank = items.findIndex((i) => i.kind === "fixed" && !i.title.trim());
    if (blank >= 0) {
      setErrors({ [`items.${blank}.title`]: ["Enter a title"] });
      toast.error("Check the highlighted fields.");
      return;
    }
    setBusy(true);
    try {
      const res = await request("admin/home-layout", "PUT", { items: strip(items).map((i) => (i.title ? { ...i, title: i.title.trim() } : i)) });
      setSaved(res.items);
      setItems(res.items);
      setErrors({});
      toast.success("Homepage layout saved. The storefront shows the new order now.");
      router.refresh();
    } catch (err) {
      setErrors(err.errors || {});
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  const shown = items.filter((i) => i.visible && (i.kind === "fixed" || i.products > 0));
  return (
    <div className="ops-layout">
      <section className="ops-card">
        <div className="ops-layout-top">
          <div>
            <p className="ops-label">Homepage order</p>
            <p className="ops-help">
              Drag a section by its handle, or focus the handle and press ↑ / ↓. Switch a section off to hide it.
              Changes go live when you save.
            </p>
          </div>
          <a className="ops-btn" href="/" target="_blank" rel="noopener noreferrer">
            View homepage <ExternalLink size={14} aria-hidden />
          </a>
        </div>
        <p className="ops-layout-preview" aria-label="Homepage preview order">
          <span>Hero</span>
          {shown.map((i) => (
            <span key={i.key}>{name(i)}</span>
          ))}
        </p>

        <ol className="ops-layout-list" aria-label="Homepage sections">
          <li className="ops-layout-row" data-locked>
            <span className="ops-layout-handle" aria-hidden>
              <Lock size={16} />
            </span>
            <span className="ops-layout-pos">—</span>
            <div className="ops-layout-main">
              <strong>Hero banners</strong>
              <small>Always first. Manage slides in Campaign banners.</small>
            </div>
          </li>
          {items.map((item, n) => {
            const err = errors[`items.${n}.title`];
            const empty = item.kind === "rail" && item.products === 0;
            return (
              <li
                key={item.key}
                ref={(el) => (el ? rows.current.set(item.key, el) : rows.current.delete(item.key))}
                className="ops-layout-row"
                data-dragging={dragKey === item.key || undefined}
                data-hidden={!item.visible || undefined}
              >
                <button
                  type="button"
                  className="ops-layout-handle"
                  aria-label={`Reorder ${name(item)}, position ${n + 1} of ${items.length}. Use arrow keys to move.`}
                  disabled={!canEdit || busy}
                  onPointerDown={(e) => startDrag(e, item.key)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                      e.preventDefault();
                      shift(n, e.key === "ArrowUp" ? n - 1 : n + 1, true);
                    }
                  }}
                >
                  <GripVertical size={18} aria-hidden />
                </button>
                <span className="ops-layout-pos">{String(n + 1).padStart(2, "0")}</span>
                <div className="ops-layout-main">
                  <div className="ops-layout-name">
                    <strong>{item.label}</strong>
                    <span className="ops-layout-kind">{item.kind === "fixed" ? "Section" : "Product rail"}</span>
                    {!item.visible ? <span className="ops-layout-state">Hidden</span> : empty ? <span className="ops-layout-state warn">No products</span> : null}
                  </div>
                  {item.kind === "fixed" ? (
                    <label className="ops-layout-title">
                      <span className="sr-only">Title shown on the homepage for {item.label}</span>
                      <input
                        value={item.title}
                        maxLength={80}
                        disabled={!canEdit || busy}
                        placeholder="Title on the homepage"
                        aria-invalid={Boolean(err)}
                        aria-describedby={err ? `layout-err-${n}` : undefined}
                        onChange={(e) => {
                          update(item.key, { title: e.target.value });
                          if (err) setErrors((current) => {
                            const next = { ...current };
                            delete next[`items.${n}.title`];
                            return next;
                          });
                        }}
                      />
                      {err && (
                        <small id={`layout-err-${n}`} className="ops-error" role="alert">
                          {err.join(" ")}
                        </small>
                      )}
                    </label>
                  ) : (
                    <small>
                      Shown as “{item.title}” · {item.products} product{item.products === 1 ? "" : "s"}
                      {empty ? " · stays off the homepage until products are added" : ""}
                    </small>
                  )}
                </div>
                <div className="ops-layout-controls">
                  <button type="button" className="ops-btn" aria-label={`Move ${name(item)} up`} disabled={!canEdit || busy || n === 0} onClick={() => shift(n, n - 1)}>
                    <ArrowUp size={15} aria-hidden />
                  </button>
                  <button type="button" className="ops-btn" aria-label={`Move ${name(item)} down`} disabled={!canEdit || busy || n === items.length - 1} onClick={() => shift(n, n + 1)}>
                    <ArrowDown size={15} aria-hidden />
                  </button>
                  <label className="ops-layout-toggle">
                    <input
                      type="checkbox"
                      role="switch"
                      className="ops-switch"
                      checked={item.visible}
                      disabled={!canEdit || busy}
                      aria-label={`Show ${name(item)} on the homepage`}
                      onChange={(e) => update(item.key, { visible: e.target.checked })}
                    />
                    <span aria-hidden>{item.visible ? "On" : "Off"}</span>
                  </label>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="sr-only" aria-live="polite">
          {typeof announce === "string" ? announce : dropMessage(announce.dropped)}
        </p>
      </section>

      {canEdit ? (
        <div className="ops-layout-bar" data-dirty={dirty || undefined}>
          <span>{dirty ? "You have unsaved changes." : "All changes saved."}</span>
          <div>
            <button type="button" className="ops-btn" disabled={!dirty || busy} onClick={() => { setItems(saved); setErrors({}); }}>
              <RotateCcw size={14} aria-hidden /> Discard
            </button>
            <button type="button" className="ops-btn ops-primary" disabled={!dirty || busy} onClick={save}>
              <Save size={14} aria-hidden /> {busy ? "Saving…" : "Save changes"}
            </button>
          </div>
        </div>
      ) : (
        <p className="ops-help">You can view the homepage layout but not change it. Ask an administrator for the “Edit home sections” permission.</p>
      )}
    </div>
  );
}
