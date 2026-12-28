"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MoreHorizontal, Pencil, Star, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { request } from "./client";
import { toast } from "./toast";

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
}

function PersonImage({ name, src, large = false }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={`ops-testimonial-avatar${large ? " is-large" : ""}`}>
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt="" onError={() => setFailed(true)} src={src} />
      ) : <span aria-hidden="true">{initials(name)}</span>}
    </span>
  );
}

function CompanyImage({ name, src }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={`${name || "Company"} logo`} className="ops-testimonial-company-logo" onError={() => setFailed(true)} src={src} />
  );
}

function Status({ value, active }) {
  return (
    <span className="ops-testimonial-statuses">
      <span className="ops-testimonial-status" data-status={value}>{value[0] + value.slice(1).toLowerCase()}</span>
      {value === "APPROVED" && <span className="ops-testimonial-status" data-status={active ? "ACTIVE" : "INACTIVE"}>{active ? "Active" : "Inactive"}</span>}
    </span>
  );
}

function TestimonialActions({ testimonial, canReview, canPublish, canEdit, canDelete, atStart, atEnd, busy, processing, onAction }) {
  const [approveActive, setApproveActive] = useState(true);
  const [confirmReject, setConfirmReject] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const canFeature = testimonial.status === "APPROVED" && testimonial.active;
  const hasMenuActions = canEdit || (testimonial.status === "APPROVED" && (canPublish || canDelete));

  function act(action, values, success) {
    onAction(testimonial, "PATCH", { action, expectedVersion: testimonial.version, ...values }, success);
  }

  return (
    <div className="ops-testimonial-row-actions">
      {testimonial.status === "PENDING" && canReview && <div className="ops-testimonial-primary-actions">
        <label className="ops-testimonial-approve-active"><input checked={approveActive} disabled={busy} onChange={(event) => setApproveActive(event.target.checked)} type="checkbox" /> Active when approved</label>
        <button className="ops-btn" disabled={busy} onClick={() => act("approve", { active: approveActive }, "Testimonial approved.")} type="button">{processing ? "Processing…" : "Approve"}</button>
        {confirmReject ? <span className="ops-testimonial-reject-confirm" role="group" aria-label={`Confirm rejecting testimonial from ${testimonial.clientName}`}>
          <span>Reject this testimonial?</span>
          <button className="ops-btn" disabled={busy} onClick={() => act("reject", {}, "Testimonial rejected.")} type="button">Confirm Reject</button>
          <button className="ops-btn" disabled={busy} onClick={() => setConfirmReject(false)} type="button">Cancel</button>
        </span> : <button className="ops-btn" disabled={busy} onClick={() => setConfirmReject(true)} type="button">Reject</button>}
      </div>}
      {canEdit && <Link aria-label={`Edit testimonial from ${testimonial.clientName}`} className="ops-btn" href={`/admin/testimonials/${testimonial.id}?mode=review`} onClick={(event) => event.stopPropagation()}><Pencil aria-hidden size={14} />Edit</Link>}
      {testimonial.status === "APPROVED" && canPublish && <button aria-label={testimonial.featured ? `Remove ${testimonial.clientName} from homepage` : `Feature ${testimonial.clientName} on homepage`} aria-pressed={testimonial.featured} className="ops-btn ops-testimonial-star" disabled={busy || (!testimonial.featured && !canFeature)} onClick={(event) => { event.stopPropagation(); act("featured", { featured: !testimonial.featured }, testimonial.featured ? "Removed from homepage." : "Featured on homepage."); }} title={testimonial.featured ? "Remove from homepage" : "Feature on homepage"} type="button"><Star aria-hidden fill={testimonial.featured ? "currentColor" : "none"} size={15} /></button>}
      {hasMenuActions && <details className="ops-testimonial-menu" onClick={(event) => event.stopPropagation()}>
        <summary aria-label={`More actions for ${testimonial.clientName}`}><MoreHorizontal aria-hidden size={17} /></summary>
        <div className="ops-testimonial-menu-popover">
          {testimonial.status === "APPROVED" && canPublish && <button className="ops-testimonial-menu-action" disabled={busy} onClick={() => act("active", { active: !testimonial.active }, testimonial.active ? "Testimonial deactivated." : "Testimonial activated.")} type="button">{testimonial.active ? "Deactivate" : "Activate"}</button>}
          {canEdit && <>
            <button className="ops-testimonial-menu-action" disabled={busy || atStart} onClick={() => onAction(testimonial, "PATCH", { move: "up" }, "Testimonial moved up.")} type="button">Move up</button>
            <button className="ops-testimonial-menu-action" disabled={busy || atEnd} onClick={() => onAction(testimonial, "PATCH", { move: "down" }, "Testimonial moved down.")} type="button">Move down</button>
          </>}
          {canDelete && testimonial.status === "APPROVED" && (confirmDelete ? <div className="ops-testimonial-delete-confirm" role="group" aria-label={`Confirm deleting testimonial from ${testimonial.clientName}`}>
            <span>Delete this testimonial?</span>
            <button className="ops-testimonial-menu-action is-danger" disabled={busy} onClick={() => onAction(testimonial, "DELETE", undefined, "Testimonial deleted.")} type="button">Confirm delete</button>
            <button className="ops-testimonial-menu-action" disabled={busy} onClick={() => setConfirmDelete(false)} type="button">Cancel</button>
          </div> : <button className="ops-testimonial-menu-action is-danger" disabled={busy} onClick={() => setConfirmDelete(true)} type="button">Delete</button>)}
        </div>
      </details>}
    </div>
  );
}

function formattedDate(value) {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

function pageHref(page, query, status) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (status !== "all") params.set("status", status);
  params.set("page", String(page));
  return `/admin/testimonials?${params}`;
}

export default function TestimonialAdminList({ testimonials, counts, duplicateIds, permissions, query, status, page, totalPages, totalCount, pageSize }) {
  const router = useRouter();
  const closeRef = useRef(null);
  const busyRef = useRef(false);
  const [busyId, setBusyId] = useState(null);
  const [selected, setSelected] = useState(null);
  const duplicateSet = useMemo(() => new Set(duplicateIds), [duplicateIds]);

  useEffect(() => {
    if (!selected) return undefined;
    closeRef.current?.focus();
    const dialog = closeRef.current?.closest("[role='dialog']");
    const focusable = Array.from(dialog?.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex='-1'])") ?? []);
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSelected(null);
      if (event.key !== "Tab" || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected]);

  async function act(testimonial, method, body, success) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusyId(testimonial.id);
    try {
      await request(`admin/testimonials/${testimonial.id}`, method, body);
      toast.success(success);
      setSelected(null);
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Unable to update this testimonial.");
      if (error.message?.includes("changed by another admin")) router.refresh();
    } finally {
      busyRef.current = false;
      setBusyId(null);
    }
  }

  function openRow(event, testimonial) {
    if (event.target.closest("a,button,summary,input,details")) return;
    setSelected(testimonial);
  }

  const tabs = [
    ["all", "All", counts.all],
    ["PENDING", "Pending", counts.PENDING],
    ["APPROVED", "Approved", counts.APPROVED],
    ["REJECTED", "Rejected", counts.REJECTED],
    ["inactive", "Inactive", counts.inactive],
  ];

  return (
    <>
      <nav aria-label="Testimonial status" className="ops-testimonial-tabs">
        {tabs.map(([value, label, count]) => <Link aria-current={status === value ? "page" : undefined} className={status === value ? "is-active" : ""} href={`/admin/testimonials${value === "all" ? "" : `?status=${value}`}`} key={value}>{label}<span>{count}</span></Link>)}
      </nav>
      <form className="ops-filters ops-testimonial-filters" method="get" action="/admin/testimonials">
        <input name="status" type="hidden" value={status} />
        <label className="ops-search">Search<div><input type="search" name="q" maxLength={120} defaultValue={query} placeholder="Client, company or testimonial" /></div></label>
        <button className="ops-btn ops-primary" type="submit">Search</button>
        <Link className="ops-link" href={`/admin/testimonials${status === "all" ? "" : `?status=${status}`}`}>Clear</Link>
      </form>
      {testimonials.length ? <div className="ops-scroll" tabIndex={0} role="region" aria-label="Testimonials">
        <table className="ops-testimonial-table">
          <thead><tr><th>Testimonial</th><th>Status</th><th>Featured</th><th>Origin</th><th>Submitted</th><th>Actions</th></tr></thead>
          <tbody>{testimonials.map((testimonial, index) => {
            const rowNumber = (page - 1) * pageSize + index;
            return <tr aria-haspopup="dialog" aria-label={`View testimonial from ${testimonial.clientName}`} className="ops-testimonial-row" key={testimonial.id} onClick={(event) => openRow(event, testimonial)} onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); setSelected(testimonial); } }} tabIndex={0}>
              <td data-label="Testimonial">
                <div className="ops-testimonial-summary">
                  <PersonImage key={`${testimonial.id}-${testimonial.avatarUrl || ""}`} name={testimonial.clientName} src={testimonial.avatarUrl} />
                  <div className="ops-testimonial-summary-text">
                    <strong>{testimonial.clientName}</strong>
                    <span>{[testimonial.position, testimonial.company].filter(Boolean).join(" \u00b7 ") || "No role or company provided"}</span>
                    <p>{testimonial.quote}</p>
                    {duplicateSet.has(testimonial.id) && <span className="ops-testimonial-duplicate" role="note">Possible duplicate. Review against the matching entry.</span>}
                  </div>
                </div>
              </td>
              <td data-label="Status"><Status value={testimonial.status} active={testimonial.active} /></td>
              <td data-label="Featured">{testimonial.featured ? "Featured" : "—"}</td>
              <td data-label="Origin">{testimonial.originTag || "General"}</td>
              <td data-label="Submitted">{formattedDate(testimonial.createdAt)}</td>
              <td data-label="Actions" onClick={(event) => event.stopPropagation()}>
                <TestimonialActions testimonial={testimonial} canReview={permissions.review} canPublish={permissions.publish} canEdit={permissions.edit} canDelete={permissions.delete} atStart={rowNumber === 0 && status === "all" && !query} atEnd={rowNumber === totalCount - 1 && status === "all" && !query} busy={busyId !== null} processing={busyId === testimonial.id} onAction={act} />
                {busyId === testimonial.id && <span className="ops-testimonial-saving" role="status">Saving…</span>}
              </td>
            </tr>;
          })}</tbody>
        </table>
      </div> : <p className="ops-empty">{query ? "No testimonials match this search." : "No testimonials match this status."}</p>}
      <nav aria-label="Testimonial pages" className="ops-testimonial-pagination">
        <span>{totalCount} {totalCount === 1 ? "testimonial" : "testimonials"} {"\u00b7"} Page {page} of {totalPages}</span>
        <div>
          <Link aria-disabled={page <= 1} className={page <= 1 ? "is-disabled" : ""} href={pageHref(Math.max(1, page - 1), query, status)}>Previous</Link>
          <Link aria-disabled={page >= totalPages} className={page >= totalPages ? "is-disabled" : ""} href={pageHref(Math.min(totalPages, page + 1), query, status)}>Next</Link>
        </div>
      </nav>
      {selected && <div className="ops-testimonial-drawer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
        <section aria-label={`Testimonial from ${selected.clientName}`} aria-modal="true" className="ops-testimonial-drawer" role="dialog">
          <header className="ops-testimonial-drawer-head">
            <h2>Testimonial details</h2>
            <button aria-label="Close testimonial details" className="ops-btn" onClick={() => setSelected(null)} ref={closeRef} type="button"><X aria-hidden size={17} /></button>
          </header>
          <div className="ops-testimonial-drawer-author">
            <PersonImage key={`${selected.id}-${selected.avatarUrl || ""}`} large name={selected.clientName} src={selected.avatarUrl} />
            <div><strong>{selected.clientName}</strong><span>{[selected.position, selected.company].filter(Boolean).join(" \u00b7 ") || "No role or company provided"}</span></div>
          </div>
          {selected.companyLogo && <div className="ops-testimonial-drawer-logo"><CompanyImage key={`${selected.id}-${selected.companyLogo}`} name={selected.company} src={selected.companyLogo} /></div>}
          <Status value={selected.status} active={selected.active} />
          <blockquote className="ops-testimonial-full-quote">{selected.quote}</blockquote>
          <dl className="ops-testimonial-drawer-facts"><div><dt>Origin</dt><dd>{selected.originTag || "General"}</dd></div><div><dt>Submitted</dt><dd>{formattedDate(selected.createdAt)}</dd></div><div><dt>Featured</dt><dd>{selected.featured ? "Yes" : "No"}</dd></div><div><dt>Consent recorded</dt><dd>{selected.consentAt ? formattedDate(selected.consentAt) : "Not recorded"}</dd></div></dl>
          <dl className="ops-testimonial-drawer-facts"><div><dt>Submission email</dt><dd>{selected.email ? <a href={`mailto:${selected.email}`}>{selected.email}</a> : "Not provided"}</dd></div></dl>
          {duplicateSet.has(selected.id) && <p className="ops-testimonial-duplicate" role="note">Possible duplicate. Compare this entry with the matching record before taking action.</p>}
          <div className="ops-testimonial-drawer-actions">
            {permissions.edit && <Link className="ops-btn" href={`/admin/testimonials/${selected.id}?mode=review`}><Pencil aria-hidden size={14} />Edit</Link>}
            {selected.status === "PENDING" && permissions.review && <TestimonialActions testimonial={selected} canReview canPublish={false} canEdit={false} canDelete={false} atStart atEnd busy={busyId !== null} processing={busyId === selected.id} onAction={act} />}
            {selected.status === "APPROVED" && permissions.publish && <TestimonialActions testimonial={selected} canReview={false} canPublish canEdit={false} canDelete={false} atStart atEnd busy={busyId !== null} processing={busyId === selected.id} onAction={act} />}
          </div>
          {busyId === selected.id && <p className="ops-testimonial-saving" role="status">Saving…</p>}
        </section>
      </div>}
    </>
  );
}
