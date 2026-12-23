import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/api";
import { clientIp } from "@/lib/rateLimit";
import { PERMISSIONS, PERMISSION_KEYS, effective } from "./permissions.js";

let synced;
/** Mirror the code catalog into AdminPermission (idempotent, once per server process). */
export function syncPermissionCatalog() {
  synced ??= (async () => {
    for (const p of PERMISSIONS)
      await prisma.adminPermission.upsert({
        where: { key: p.key },
        update: { module: p.module, action: p.action, label: p.label, description: p.description || null, position: p.position },
        create: { key: p.key, module: p.module, action: p.action, label: p.label, description: p.description || null, position: p.position },
      });
    await prisma.adminPermission.deleteMany({ where: { key: { notIn: PERMISSION_KEYS } } });
  })().catch((e) => {
    synced = undefined;
    throw e;
  });
  return synced;
}

/** Live, database-resolved access for one admin user. Never cached in tokens, so role, permission,
 * status and Super Admin changes apply to the very next request in every tab.
 * @param {number} userId @returns {Promise<{superAdmin:boolean, active:boolean, role:{id:number,name:string,active:boolean}|null, permissions:string[]}>} */
export async function adminAccess(userId) {
  const u = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      role: true,
      isSuperAdmin: true,
      staffActive: true,
      adminRole: {
        select: { id: true, name: true, active: true, permissions: { select: { permission: { select: { key: true } } } } },
      },
    },
  });
  if (!u || u.role !== "ADMIN") return { superAdmin: false, active: false, role: null, permissions: [] };
  const superAdmin = u.isSuperAdmin && u.staffActive;
  const granted = superAdmin
    ? PERMISSION_KEYS
    : u.staffActive && u.adminRole?.active
      ? [...effective(u.adminRole.permissions.map((p) => p.permission.key))]
      : [];
  return {
    superAdmin,
    active: u.staffActive,
    role: u.adminRole && { id: u.adminRole.id, name: u.adminRole.name, active: u.adminRole.active },
    permissions: granted,
  };
}

/** Requirement: a key, an array of keys (all), { any: [...] }, or STAFF (any active staff). */
export const STAFF = Symbol("any active staff");
export function allows(access, need) {
  if (!access.active) return false;
  if (need === STAFF) return true;
  const has = (k) => access.permissions.includes(k);
  if (typeof need === "string") return has(need);
  if (Array.isArray(need)) return need.every(has);
  if (need?.any) return need.any.some(has);
  return false; // unknown requirement: deny by default
}
/** 403 for authenticated staff without permission (never 401: that would trigger sign-out). */
export function forbidden(access) {
  return new HttpError(
    403,
    access.active ? "You don't have permission to do that." : "This staff account is inactive.",
  );
}
export async function requirePermission(user, need) {
  const access = await adminAccess(user.id);
  if (!allows(access, need)) throw forbidden(access);
  return access;
}

/** Append an administrative audit entry inside the caller's transaction. */
export function audit(tx, { actor, action, targetType, targetId = null, summary, detail, req }) {
  return tx.auditLog.create({
    data: {
      actorId: actor?.id ?? null,
      action,
      targetType,
      targetId,
      summary: String(summary).slice(0, 255),
      detail: detail ?? undefined,
      ip: req ? clientIp(req)?.slice(0, 64) : null,
    },
  });
}
