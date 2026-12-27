"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Lock, Save, ShieldPlus, Trash2 } from "lucide-react";
import { request } from "./client";
import { toast } from "./toast";
import { useAccess } from "./AccessContext";
import { Field } from "./StaffForms";

/** Catalog-driven role editor. `groups` comes from GET /admin/permissions (the backend catalog). */
export default function RoleForm({ role, groups, selfService, canEditDetails, canEditPermissions, canDelete }) {
  const router = useRouter();
  const access = useAccess();
  const all = useMemo(() => groups.flatMap((g) => g.permissions), [groups]);
  const byKey = useMemo(() => new Map(all.map((p) => [p.key, p])), [all]);
  const [form, setForm] = useState({ name: role?.name || "", description: role?.description || "", active: role ? role.active : true });
  const [keys, setKeys] = useState(() => new Set(role?.permissions || []));
  const [open, setOpen] = useState(() => new Set(groups.filter((g) => g.permissions.some((p) => role?.permissions?.includes(p.key))).map((g) => g.key)));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  // Non-Super Admins can only grant what they hold; the API enforces the same rule.
  const grantable = (k) => access.superAdmin || access.permissions.includes(k) || keys.has(k);
  const ownRole = !access.superAdmin && role && access.role === role.name;
  const locked = !canEditPermissions || ownRole;

  const prereqs = (k, out = new Set()) => {
    for (const r of byKey.get(k)?.requires || []) {
      if (!out.has(r)) {
        out.add(r);
        prereqs(r, out);
      }
    }
    return out;
  };
  const dependents = (k, out = new Set()) => {
    for (const p of all) {
      if (p.requires.includes(k) && !out.has(p.key)) {
        out.add(p.key);
        dependents(p.key, out);
      }
    }
    return out;
  };
  const label = (k) => byKey.get(k)?.label || k;
  /** Turning a permission on also turns on what it needs; turning one off turns off what needs it. Both are announced. */
  function setMany(list, on) {
    const next = new Set(keys),
      changed = [];
    for (const k of list) {
      if (on) {
        for (const r of [k, ...prereqs(k)]) {
          if (!next.has(r) && grantable(r)) {
            next.add(r);
            if (r !== k) changed.push(r);
          }
        }
      } else {
        for (const d of [k, ...dependents(k)]) {
          if (next.delete(d) && d !== k && !list.includes(d)) changed.push(d);
        }
      }
    }
    setKeys(next);
    setNote(
      changed.length
        ? `${on ? "Also turned on (required)" : "Also turned off (they depend on it)"}: ${[...new Set(changed)].map(label).join(", ")}.`
        : "",
    );
  }
  const toggleGroup = (g) => setOpen((o) => (o.has(g) ? new Set([...o].filter((x) => x !== g)) : new Set([...o, g])));

  async function submit(e) {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = ["Role name needs at least 2 characters"];
    if (Object.keys(errs).length) {
      setErrors(errs);
      setMessage("Check the highlighted fields.");
      toast.error("Check the highlighted fields.");
      return;
    }
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      const body = { name: form.name.trim(), description: form.description.trim() || null, active: form.active, ...(locked ? {} : { permissions: [...keys] }) };
      const r = await request(role ? `admin/roles/${role.id}` : "admin/roles", role ? "PUT" : "POST", body);
      toast.success(role ? "Role saved. Changes apply to assigned staff immediately." : `Role “${r.role.name}” created.`);
      if (role) router.refresh();
      else router.push(`/admin/roles/${r.role.id}`);
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    setBusy(true);
    try {
      await request(`admin/roles/${role.id}`, "DELETE");
      toast.success(`Role “${role.name}” deleted.`);
      router.push("/admin/roles");
      router.refresh();
    } catch (err) {
      setMessage(err.message);
      toast.error(err.message);
      setConfirmDelete(false);
    } finally {
      setBusy(false);
    }
  }
  const selectable = all.filter((p) => grantable(p.key));
  return (
    <form className="ops-role" onSubmit={submit} noValidate>
      {message && (
        <p className="ops-notice" role="alert">
          {message}
        </p>
      )}
      <section className="ops-card ops-form">
        <p className="ops-label">Role / details</p>
        <fieldset className="ops-grid" disabled={busy || !canEditDetails}>
          <Field label="Role name" name="name" error={errors.name} hint="Your own name for the role, e.g. Order Manager. Must be unique.">
            <input name="name" value={form.name} maxLength={64} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "err-name" : undefined} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Status" name="active" hint="Inactive roles grant nothing, even while assigned.">
            <select value={form.active ? "1" : "0"} onChange={(e) => setForm({ ...form, active: e.target.value === "1" })}>
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          </Field>
          <Field label="Description (optional)" name="description" wide error={errors.description}>
            <textarea rows={2} maxLength={255} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
        </fieldset>
      </section>

      <section className="ops-card ops-perms" aria-labelledby="perm-head">
        <div className="ops-cardhead">
          <div>
            <p className="ops-label">Role / permissions</p>
            <h2 id="perm-head">
              {keys.size} of {all.length} permissions selected
            </h2>
          </div>
          {!locked && (
            <div className="ops-actions">
              <button type="button" className="ops-btn" onClick={() => setMany(selectable.map((p) => p.key), true)}>
                Select all
              </button>
              <button type="button" className="ops-btn" onClick={() => setMany([...keys], false)}>
                Deselect all
              </button>
              <button type="button" className="ops-btn" onClick={() => setOpen(open.size ? new Set() : new Set(groups.map((g) => g.key)))}>
                {open.size ? "Collapse all" : "Expand all"}
              </button>
            </div>
          )}
        </div>
        {ownRole && <p className="ops-notice">This is your own role, so you can’t change its permissions.</p>}
        {!canEditPermissions && !ownRole && <p className="ops-notice">Your role can’t change permissions. They are shown read only.</p>}
        {errors.permissions && (
          <p className="ops-notice" role="alert">
            {[].concat(errors.permissions).join(" ")}
          </p>
        )}
        <p className="ops-help" aria-live="polite">
          {note || "View permissions are required before create, edit, delete and other actions in a module; turning one on turns on what it needs."}
        </p>
        <div className="ops-perm-groups">
          {groups.map((g) => {
            const on = g.permissions.filter((p) => keys.has(p.key)).length;
            const expanded = open.has(g.key);
            return (
              <div key={g.key} className="ops-perm-group" data-open={expanded || undefined}>
                <div className="ops-perm-head">
                  <button type="button" className="ops-perm-title" aria-expanded={expanded} aria-controls={`perm-${g.key}`} onClick={() => toggleGroup(g.key)}>
                    <ChevronDown size={16} aria-hidden />
                    <b>{g.label}</b>
                    <span className="ops-count" data-full={on === g.permissions.length || undefined}>
                      {on}/{g.permissions.length}
                    </span>
                  </button>
                  {!locked && (
                    <span className="ops-actions">
                      <button type="button" className="ops-btn ops-btn-sm" aria-label={`Select all ${g.label} permissions`} onClick={() => setMany(g.permissions.filter((p) => grantable(p.key)).map((p) => p.key), true)}>
                        All
                      </button>
                      <button type="button" className="ops-btn ops-btn-sm" aria-label={`Deselect all ${g.label} permissions`} onClick={() => setMany(g.permissions.map((p) => p.key), false)}>
                        None
                      </button>
                    </span>
                  )}
                </div>
                {expanded && (
                  <ul id={`perm-${g.key}`} className="ops-perm-list">
                    {g.permissions.map((p) => {
                      const checked = keys.has(p.key);
                      const disabled = locked || busy || (!checked && !grantable(p.key));
                      return (
                        <li key={p.key}>
                          <label className="ops-switch-row">
                            <span>
                              <b>{p.label}</b>
                              <small id={`perm-desc-${p.key}`}>
                                {p.description}
                                {p.requires.length > 0 && <> Requires: {p.requires.map(label).join(", ")}.</>}
                                {!grantable(p.key) && " You don’t hold this permission, so you can’t grant it."}
                              </small>
                              <code>{p.key}</code>
                            </span>
                            <input type="checkbox" role="switch" className="ops-switch" checked={checked} disabled={disabled} aria-label={p.label} aria-describedby={`perm-desc-${p.key}`} onChange={(e) => setMany([p.key], e.target.checked)} />
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
          <div className="ops-perm-group" data-open>
            <div className="ops-perm-head">
              <span className="ops-perm-title">
                <Lock size={15} aria-hidden />
                <b>Self-service (every active staff account)</b>
              </span>
            </div>
            <ul className="ops-perm-list">
              {selfService.map((s) => (
                <li key={s}>
                  <label className="ops-switch-row">
                    <span>
                      <b>{s}</b>
                      <small>Always on. Not part of any role.</small>
                    </span>
                    <input type="checkbox" role="switch" className="ops-switch" aria-label={s} checked disabled readOnly />
                  </label>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="ops-save">
        {(canEditDetails || !locked) && (
          <button className="ops-btn ops-primary" disabled={busy}>
            {role ? <Save size={16} aria-hidden /> : <ShieldPlus size={16} aria-hidden />}
            {busy ? "Saving…" : role ? "Save role" : "Create role"}
          </button>
        )}
        {role && canDelete && !confirmDelete && (
          <button type="button" className="ops-btn ops-danger" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={15} aria-hidden /> Delete role
          </button>
        )}
      </div>
      {confirmDelete && (
        <div className="ops-notice" role="alertdialog" aria-label="Confirm role deletion">
          <div>
            <b>{role._count.staff ? `“${role.name}” is assigned to ${role._count.staff} staff. Change or remove those assignments before deleting it.` : `Delete “${role.name}”? This can’t be undone.`}</b>
            <div className="ops-actions">
              {!role._count.staff && (
                <button type="button" className="ops-btn ops-danger" disabled={busy} onClick={remove}>
                  Delete role
                </button>
              )}
              <button type="button" className="ops-btn" onClick={() => setConfirmDelete(false)}>
                Keep role
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
