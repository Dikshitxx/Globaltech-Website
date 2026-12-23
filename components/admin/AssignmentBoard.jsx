"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, UserCheck, X } from "lucide-react";
import { request } from "./client";
import { toast } from "./toast";
import { useAccess, useCan } from "./AccessContext";
import Avatar from "./Avatar";
import { Badge } from "./Panel";

/** Assign, change or remove one staff member's role. Picking staff and picking a role are both searchable. */
export default function AssignmentBoard({ rows, roles, me }) {
  const router = useRouter(),
    can = useCan(),
    access = useAccess();
  const [staffQuery, setStaffQuery] = useState("");
  const [roleQuery, setRoleQuery] = useState("");
  const [target, setTarget] = useState(null);
  const [roleId, setRoleId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmRemove, setConfirmRemove] = useState(false);

  const staff = useMemo(() => {
    const q = staffQuery.trim().toLowerCase();
    return q ? rows.filter((r) => `${r.firstName} ${r.lastName} ${r.email} ${r.adminRole?.name || ""}`.toLowerCase().includes(q)) : rows;
  }, [rows, staffQuery]);
  const roleList = useMemo(() => {
    const q = roleQuery.trim().toLowerCase();
    return q ? roles.filter((r) => `${r.name} ${r.description || ""}`.toLowerCase().includes(q)) : roles;
  }, [roles, roleQuery]);

  const blocked = (r) =>
    r.id === me ? "You can’t change your own role." : r.isSuperAdmin && !access.superAdmin ? "Only a Super Admin can change a Super Admin." : "";
  function pick(r) {
    setTarget(r);
    setRoleId(r.adminRole?.id ?? null);
    setRoleQuery("");
    setError("");
    setConfirmRemove(false);
  }
  async function save(nextRole) {
    setBusy(true);
    setError("");
    try {
      await request(`admin/assignments/${target.id}`, "PUT", { roleId: nextRole, expectedRoleId: target.adminRole?.id ?? null });
      const name = roles.find((r) => r.id === nextRole)?.name;
      toast.success(nextRole === null ? `Role removed from ${target.firstName}.` : `${target.firstName} now has the ${name} role.`);
      setTarget(null);
      router.refresh();
    } catch (e) {
      setError(e.message);
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  }
  const has = Boolean(target?.adminRole);
  const mayAssign = has ? can("assignments.change") : can("assignments.assign");

  return (
    <div className="ops-assign">
      <section className="ops-card">
        <div className="ops-cardhead">
          <div>
            <p className="ops-label">Assignment / staff</p>
            <h2>
              {staff.length} staff {staffQuery && `matching “${staffQuery}”`}
            </h2>
          </div>
          <label className="ops-search">
            <Search size={15} aria-hidden />
            <input type="search" placeholder="Search name, email or role" aria-label="Search staff by name, email or current role" value={staffQuery} onChange={(e) => setStaffQuery(e.target.value)} />
          </label>
        </div>
        {staff.length ? (
          <div className="ops-scroll">
            <table className="ops-table-cards">
              <thead>
                <tr>
                  <th>Staff name</th>
                  <th>Email</th>
                  <th>Assigned role</th>
                  <th>Status</th>
                  <th>
                    <span className="ops-sr">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {staff.map((r) => {
                  const why = blocked(r);
                  return (
                    <tr key={r.id} aria-selected={target?.id === r.id || undefined}>
                      <td data-label="Staff">
                        <span className="ops-person">
                          <Avatar user={r} size={30} />
                          <span>
                            {r.firstName} {r.lastName}
                            {r.isSuperAdmin && <Badge value="ACTIVE" label="Super Admin" />}
                          </span>
                        </span>
                      </td>
                      <td data-label="Email">{r.email}</td>
                      <td data-label="Role">{r.adminRole ? <>{r.adminRole.name}{!r.adminRole.active && <small className="ops-weak"> (inactive role)</small>}</> : <span className="ops-weak">No role</span>}</td>
                      <td data-label="Status">
                        <Badge value={r.staffActive ? "ACTIVE" : "INACTIVE"} />
                      </td>
                      <td>
                        {why ? (
                          <span className="ops-muted">{why}</span>
                        ) : (
                          <button type="button" className="ops-btn" onClick={() => pick(r)} aria-label={`${r.adminRole ? "Change or remove" : "Assign"} role for ${r.firstName} ${r.lastName}`}>
                            <UserCheck size={14} aria-hidden /> {r.adminRole ? "Change" : "Assign"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="ops-empty">{rows.length ? "No staff match that search." : "No admin staff yet. Create staff accounts first."}</p>
        )}
      </section>

      {target && (
        <section className="ops-card ops-assign-panel" aria-labelledby="assign-head">
          <div className="ops-cardhead">
            <div>
              <p className="ops-label">Assignment / role</p>
              <h2 id="assign-head">
                {target.firstName} {target.lastName}
              </h2>
              <small className="ops-weak">Current role: {target.adminRole?.name || "none"}</small>
            </div>
            <button type="button" className="ops-iconbtn" aria-label="Close role picker" onClick={() => setTarget(null)}>
              <X size={18} aria-hidden />
            </button>
          </div>
          {error && (
            <p className="ops-notice" role="alert">
              {error}
            </p>
          )}
          {target.isSuperAdmin && <p className="ops-help">Super Admins have full access whatever role they hold.</p>}
          {mayAssign ? (
            <>
              <label className="ops-search">
                <Search size={15} aria-hidden />
                <input type="search" placeholder="Search active roles" aria-label="Search active roles" value={roleQuery} onChange={(e) => setRoleQuery(e.target.value)} />
              </label>
              {roles.length === 0 ? (
                <p className="ops-empty">No active roles. Create a role first.</p>
              ) : (
                <div role="radiogroup" aria-label="Active roles" className="ops-role-picker">
                  {roleList.map((r) => (
                    <label key={r.id} className="ops-role-option" data-current={target.adminRole?.id === r.id || undefined}>
                      <input type="radio" name="role" checked={roleId === r.id} onChange={() => setRoleId(r.id)} />
                      <span>
                        <b>{r.name}</b>
                        <small>
                          {r._count.permissions} permission{r._count.permissions === 1 ? "" : "s"}
                          {r.description ? ` · ${r.description}` : ""}
                        </small>
                      </span>
                    </label>
                  ))}
                  {!roleList.length && <p className="ops-empty">No roles match.</p>}
                </div>
              )}
              <div className="ops-actions">
                <button type="button" className="ops-btn ops-primary" disabled={busy || !roleId || roleId === target.adminRole?.id} onClick={() => save(roleId)}>
                  {busy ? "Saving…" : has ? "Change role" : "Assign role"}
                </button>
              </div>
            </>
          ) : (
            <p className="ops-help">Your role can’t {has ? "change" : "assign"} roles.</p>
          )}
          {has && can("assignments.remove") && (
            <div className="ops-actions">
              {confirmRemove ? (
                <>
                  <span>Remove {target.adminRole.name}? They’ll lose all role permissions immediately.</span>
                  <button type="button" className="ops-btn ops-danger" disabled={busy} onClick={() => save(null)}>
                    Remove role
                  </button>
                  <button type="button" className="ops-btn" onClick={() => setConfirmRemove(false)}>
                    Cancel
                  </button>
                </>
              ) : (
                <button type="button" className="ops-btn ops-danger" onClick={() => setConfirmRemove(true)}>
                  Remove role
                </button>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
