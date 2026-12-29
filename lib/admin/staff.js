import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { HttpError, parse, validation } from "@/lib/api";
import { capitalizeName, formValidation, normalizePhone } from "@/lib/validation/formValidation";
import { MEDIA_URL } from "./profile.js";
import { audit, syncPermissionCatalog } from "./rbac.js";
import { PERMISSION_KEYS, isReservedRoleName, missingPrerequisites, permissionOf } from "./permissions.js";

/* ───────── shared ───────── */
const str = z.string().max(191);
const pageQuery = z.object({
  q: z.string().trim().max(120).default(""),
  status: z.enum(["", "active", "inactive"]).default(""),
  page: z.coerce.number().int().min(1).max(10000).default(1),
});
const PAGE = 20;
/** Never select passwordHash or session data for staff APIs. */
export const staffSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  countryCode: true,
  number: true,
  phone: true,
  avatarUrl: true,
  staffActive: true,
  isSuperAdmin: true,
  createdAt: true,
  updatedAt: true,
  adminRole: { select: { id: true, name: true, active: true } },
};
const conflict = (m) => new HttpError(409, m);
const denied = (m) => new HttpError(403, m);
const name = (u) => `${u.firstName} ${u.lastName}`.trim();
const search = (q) =>
  q ? { OR: [{ firstName: { contains: q } }, { lastName: { contains: q } }, { email: { contains: q } }] } : {};
const staffWhere = (q, status) => ({
  role: "ADMIN",
  deletedAt: null,
  ...search(q),
  ...(status ? { staffActive: status === "active" } : {}),
});
async function lockStaff(tx, id) {
  await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${id} FOR UPDATE`;
  const target = await tx.user.findFirst({ where: { id, role: "ADMIN", deletedAt: null }, select: staffSelect });
  if (!target) throw new HttpError(404, "Staff account not found.");
  return target;
}
/** Ordinary staff may never act on a Super Admin account or on themselves through management APIs. */
function guardTarget(actor, access, target, { self = "Use Edit Profile to change your own account." } = {}) {
  if (target.id === actor.id) throw denied(self);
  if (target.isSuperAdmin && !access.superAdmin) throw denied("Only a Super Admin can change a Super Admin account.");
}
/** Ordinary staff may only manage colleagues whose role grants nothing beyond their own access, so
 * "edit staff" can never be used to take over, lock out or demote someone more privileged. */
async function guardOutrank(tx, access, target) {
  if (access.superAdmin || !target.adminRole) return;
  const held = await tx.adminRolePermission.findMany({ where: { roleId: target.adminRole.id }, select: { permission: { select: { key: true } } } });
  if (held.some((h) => !access.permissions.includes(h.permission.key)))
    throw denied("This staff member has permissions you don't have. Ask a Super Admin to change their account.");
}
async function activeSuperAdmins(tx) {
  return tx.user.count({ where: { role: "ADMIN", deletedAt: null, isSuperAdmin: true, staffActive: true } });
}
async function endSessions(tx, id) {
  await tx.refreshToken.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } });
  await tx.user.update({ where: { id }, data: { sessionVersion: { increment: 1 } } });
}

/* ───────── staff ───────── */
export async function listStaff(query) {
  const { q, status, page } = parse(pageQuery, query);
  const where = staffWhere(q, status);
  const [rows, total] = await Promise.all([
    prisma.user.findMany({ where, select: staffSelect, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE, take: PAGE }),
    prisma.user.count({ where }),
  ]);
  return { rows, total, page, pageSize: PAGE };
}
export async function readStaff(id) {
  const user = await prisma.user.findFirst({ where: { id, role: "ADMIN", deletedAt: null }, select: staffSelect });
  if (!user) throw new HttpError(404, "Staff account not found.");
  const activity = await prisma.auditLog.findMany({
    where: { OR: [{ targetType: "staff", targetId: id }, { actorId: id }] },
    orderBy: { id: "desc" },
    take: 15,
    select: { id: true, action: true, summary: true, createdAt: true, actor: { select: { firstName: true, lastName: true } } },
  });
  return { user, activity };
}

const avatar = z.string().regex(MEDIA_URL, "Upload the image first.").nullable().optional();
const createBody = z
  .object({ firstName: str, lastName: str, email: str, countryCode: str, number: str, password: z.string().max(64), confirmPassword: z.string().max(64), avatarUrl: avatar, active: z.boolean() })
  .strict();
const editBody = z.object({ firstName: str, lastName: str, email: str, countryCode: str, number: str, avatarUrl: avatar }).strict();
const emailKey = (v) => String(v || "").trim().toLowerCase();
const unique = (e) => {
  if (e.code === "P2002") throw conflict("An account already uses this email or phone number.");
  throw e;
};

/** New staff start with no role, so no admin permissions until someone assigns one. */
export async function createStaff(actor, input, req) {
  const raw = parse(createBody, input);
  const data = { ...raw, firstName: capitalizeName(raw.firstName), lastName: capitalizeName(raw.lastName), email: emailKey(raw.email) };
  validation(formValidation.register.validate(data));
  const phone = normalizePhone(data.countryCode, data.number);
  const passwordHash = await bcrypt.hash(data.password, 12);
  return prisma
    .$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          countryCode: data.countryCode,
          number: phone.slice(data.countryCode.length),
          phone,
          passwordHash,
          avatarUrl: data.avatarUrl ?? null,
          role: "ADMIN",
          // Created by an administrator who vouches for the mailbox; no customer OTP step.
          isVerified: true,
          staffActive: data.active,
          isSuperAdmin: false,
          adminRoleId: null,
        },
        select: staffSelect,
      });
      await audit(tx, { actor, req, action: "staff.create", targetType: "staff", targetId: user.id, summary: `Created staff ${name(user)} <${user.email}> (${data.active ? "active" : "inactive"}, no role)` });
      return user;
    })
    .catch(unique);
}

export async function updateStaff(actor, access, id, input, req) {
  const raw = parse(editBody, input);
  const data = { ...raw, firstName: capitalizeName(raw.firstName), lastName: capitalizeName(raw.lastName), email: emailKey(raw.email) };
  validation(formValidation.profile.validate(data));
  const phone = normalizePhone(data.countryCode, data.number);
  return prisma
    .$transaction(async (tx) => {
      const target = await lockStaff(tx, id);
      guardTarget(actor, access, target);
      await guardOutrank(tx, access, target);
      // The email is the sign-in and password-reset address: changing it hands over the account, so
      // only a Super Admin may do it, and the old sessions end.
      const emailChanged = data.email !== emailKey(target.email);
      if (emailChanged && !access.superAdmin) throw denied("Only a Super Admin can change a staff member's email.");
      const user = await tx.user.update({
        where: { id },
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          countryCode: data.countryCode,
          number: phone.slice(data.countryCode.length),
          phone,
          ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
        },
        select: staffSelect,
      });
      if (emailChanged) {
        await endSessions(tx, id);
      }
      const changed = ["firstName", "lastName", "email", "phone", "avatarUrl"].filter((f) => target[f] !== user[f]);
      if (changed.length)
        await audit(tx, { actor, req, action: "staff.update", targetType: "staff", targetId: id, summary: `Updated ${name(user)}: ${changed.join(", ")}`, detail: { changed } });
      return user;
    })
    .catch(unique);
}

export async function setStaffStatus(actor, access, id, input, req) {
  const { active } = parse(z.object({ active: z.boolean() }).strict(), input);
  return prisma.$transaction(async (tx) => {
    const target = await lockStaff(tx, id);
    guardTarget(actor, access, target, { self: "You can't change your own account status." });
    await guardOutrank(tx, access, target);
    if (target.staffActive === active) return target;
    // Serialise against concurrent Super Admin changes before counting.
    if (target.isSuperAdmin) await tx.$queryRaw`SELECT id FROM "User" WHERE role = 'ADMIN' AND isSuperAdmin = true FOR UPDATE`;
    if (!active && target.isSuperAdmin && (await activeSuperAdmins(tx)) <= 1)
      throw conflict("This is the last active Super Admin. Make another Super Admin first.");
    const user = await tx.user.update({ where: { id }, data: { staffActive: active }, select: staffSelect });
    // Deactivation signs the account out everywhere immediately.
    if (!active) await endSessions(tx, id);
    await audit(tx, { actor, req, action: active ? "staff.activate" : "staff.deactivate", targetType: "staff", targetId: id, summary: `${active ? "Activated" : "Deactivated"} ${name(user)}` });
    return user;
  });
}

/** Only a Super Admin can grant or revoke the designation; at least one active Super Admin remains. */
export async function setSuperAdmin(actor, access, id, input, req) {
  const { superAdmin } = parse(z.object({ superAdmin: z.boolean() }).strict(), input);
  if (!access.superAdmin) throw denied("Only a Super Admin can change Super Admin access.");
  if (id === actor.id) throw denied("Another Super Admin must change your Super Admin access.");
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "User" WHERE role = 'ADMIN' AND isSuperAdmin = true FOR UPDATE`;
    const target = await lockStaff(tx, id);
    if (target.isSuperAdmin === superAdmin) return target;
    if (superAdmin && !target.staffActive) throw conflict("Activate this account before making it a Super Admin.");
    if (!superAdmin && target.staffActive && (await activeSuperAdmins(tx)) <= 1)
      throw conflict("At least one active Super Admin must remain.");
    const user = await tx.user.update({ where: { id }, data: { isSuperAdmin: superAdmin }, select: staffSelect });
    await audit(tx, { actor, req, action: superAdmin ? "superadmin.grant" : "superadmin.revoke", targetType: "staff", targetId: id, summary: `${superAdmin ? "Granted" : "Revoked"} Super Admin for ${name(user)}` });
    return user;
  });
}

/* ───────── roles ───────── */
const roleSelect = {
  id: true,
  name: true,
  description: true,
  active: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { permissions: true, staff: true } },
};
export async function listRoles(query) {
  const { q, status } = parse(pageQuery, query);
  return prisma.adminRole.findMany({
    where: { ...(q ? { OR: [{ name: { contains: q } }, { description: { contains: q } }] } : {}), ...(status ? { active: status === "active" } : {}) },
    select: roleSelect,
    orderBy: { name: "asc" },
  });
}
export async function readRole(id) {
  const role = await prisma.adminRole.findUnique({
    where: { id },
    select: {
      ...roleSelect,
      permissions: { select: { permission: { select: { key: true } } } },
      staff: { where: { deletedAt: null }, select: { id: true, firstName: true, lastName: true, email: true, staffActive: true }, orderBy: { firstName: "asc" } },
    },
  });
  if (!role) throw new HttpError(404, "Role not found.");
  const { permissions, ...rest } = role;
  return { ...rest, permissions: permissions.map((p) => p.permission.key).filter((k) => permissionOf(k)) };
}

const roleBody = z
  .object({
    name: z.string().trim().min(2, "Role name needs at least 2 characters").max(64),
    description: z.string().trim().max(255).nullish(),
    active: z.boolean(),
    permissions: z.array(z.string().max(64)).max(PERMISSION_KEYS.length).optional(),
  })
  .strict();
function checkRole(v) {
  const errors = {};
  if (isReservedRoleName(v.name)) errors.name = ["Super Admin is a protected system designation, not a role name."];
  if (v.permissions) {
    const unknown = v.permissions.filter((k) => !permissionOf(k));
    if (unknown.length) errors.permissions = [`Unknown permission(s): ${unknown.join(", ")}`];
    else {
      const gaps = missingPrerequisites(v.permissions);
      if (gaps.length)
        errors.permissions = gaps.map(([k, r]) => `${permissionOf(k).label} requires ${permissionOf(r).label}.`);
    }
  }
  if (Object.keys(errors).length) throw new HttpError(422, "Check the role details.", errors);
}
/** Non-Super Admins can only hand out permissions they hold themselves. */
function guardGrant(access, keys) {
  if (access.superAdmin) return;
  const extra = keys.filter((k) => !access.permissions.includes(k));
  if (extra.length)
    throw denied(`You can't grant permissions you don't have: ${extra.map((k) => permissionOf(k)?.label || k).join(", ")}.`);
}
const has = (access, key) => access.superAdmin || access.permissions.includes(key);
async function setPermissions(tx, roleId, keys) {
  await syncPermissionCatalog();
  const ids = await tx.adminPermission.findMany({ where: { key: { in: keys } }, select: { id: true } });
  await tx.adminRolePermission.deleteMany({ where: { roleId } });
  if (ids.length) await tx.adminRolePermission.createMany({ data: ids.map((p) => ({ roleId, permissionId: p.id })) });
}
const uniqueRole = (e) => {
  if (e.code === "P2002") throw new HttpError(422, "That role name is already used.", { name: ["Choose a unique role name."] });
  throw e;
};

export async function saveRole(actor, access, id, input, req) {
  const v = parse(roleBody, input);
  checkRole(v);
  const description = v.description || null;
  return prisma
    .$transaction(async (tx) => {
      if (!id) {
        const keys = [...new Set(v.permissions || [])];
        if (keys.length && !has(access, "roles.permissions")) throw denied("You don't have permission to set role permissions.");
        guardGrant(access, keys);
        const role = await tx.adminRole.create({ data: { name: v.name, description, active: v.active }, select: { id: true, name: true } });
        await setPermissions(tx, role.id, keys);
        await audit(tx, { actor, req, action: "role.create", targetType: "role", targetId: role.id, summary: `Created role ${role.name} with ${keys.length} permission(s)`, detail: { permissions: keys, active: v.active } });
        return readRoleTx(tx, role.id);
      }
      await tx.$queryRaw`SELECT id FROM "AdminRole" WHERE id = ${id} FOR UPDATE`;
      const current = await tx.adminRole.findUnique({ where: { id }, select: { name: true, description: true, active: true, permissions: { select: { permission: { select: { key: true } } } } } });
      if (!current) throw new HttpError(404, "Role not found.");
      if (!access.superAdmin && access.role?.id === id) throw denied("You can't change the role you are assigned to.");
      const before = current.permissions.map((p) => p.permission.key);
      const detailsChanged = current.name !== v.name || (current.description || null) !== description || current.active !== v.active;
      const keys = v.permissions ? [...new Set(v.permissions)] : before;
      const added = keys.filter((k) => !before.includes(k)),
        removed = before.filter((k) => !keys.includes(k));
      if (detailsChanged && !has(access, "roles.edit")) throw denied("You don't have permission to edit roles.");
      if ((added.length || removed.length) && !has(access, "roles.permissions")) throw denied("You don't have permission to change role permissions.");
      guardGrant(access, added);
      if (detailsChanged) await tx.adminRole.update({ where: { id }, data: { name: v.name, description, active: v.active } });
      if (added.length || removed.length) await setPermissions(tx, id, keys);
      if (detailsChanged)
        await audit(tx, { actor, req, action: "role.update", targetType: "role", targetId: id, summary: `Updated role ${v.name}${current.active !== v.active ? ` (${v.active ? "activated" : "deactivated"})` : ""}`, detail: { name: [current.name, v.name], active: [current.active, v.active] } });
      if (added.length || removed.length)
        await audit(tx, { actor, req, action: "role.permissions", targetType: "role", targetId: id, summary: `Permissions of ${v.name}: +${added.length} / -${removed.length}`, detail: { added, removed } });
      return readRoleTx(tx, id);
    })
    .catch(uniqueRole);
}
async function readRoleTx(tx, id) {
  const r = await tx.adminRole.findUnique({ where: { id }, select: { ...roleSelect, permissions: { select: { permission: { select: { key: true } } } } } });
  return { ...r, permissions: r.permissions.map((p) => p.permission.key) };
}

export async function deleteRole(actor, access, id, req) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "AdminRole" WHERE id = ${id} FOR UPDATE`;
    const role = await tx.adminRole.findUnique({ where: { id }, select: { name: true, _count: { select: { staff: true } } } });
    if (!role) throw new HttpError(404, "Role not found.");
    if (!access.superAdmin && access.role?.id === id) throw denied("You can't delete the role you are assigned to.");
    if (role._count.staff)
      throw conflict(`${role.name} is assigned to ${role._count.staff} staff account(s). Change or remove those assignments first.`);
    await tx.adminRole.delete({ where: { id } });
    await audit(tx, { actor, req, action: "role.delete", targetType: "role", targetId: id, summary: `Deleted role ${role.name}` });
    return { id };
  });
}

/* ───────── role assignment ───────── */
/** Staff teams are small: the board loads up to 500 accounts and searches them in the browser. */
export async function listAssignments(query) {
  const { q, status } = parse(pageQuery, query);
  const where = staffWhere(q, status);
  const [rows, total, roles] = await Promise.all([
    prisma.user.findMany({ where, select: staffSelect, orderBy: [{ firstName: "asc" }, { lastName: "asc" }], take: 500 }),
    prisma.user.count({ where }),
    prisma.adminRole.findMany({ where: { active: true }, select: { id: true, name: true, description: true, _count: { select: { permissions: true } } }, orderBy: { name: "asc" } }),
  ]);
  return { rows, total, roles };
}
const assignBody = z.object({ roleId: z.number().int().positive().nullable(), expectedRoleId: z.number().int().positive().nullable() }).strict();
/** The permission an assignment request needs, from the target's current role. */
export async function assignmentNeed(staffId, input) {
  const { roleId } = parse(assignBody, input);
  const current = await prisma.user.findUnique({ where: { id: staffId }, select: { adminRoleId: true } });
  if (roleId === null) return "assignments.remove";
  return current?.adminRoleId ? "assignments.change" : "assignments.assign";
}
export async function assignRole(actor, access, staffId, input, req) {
  const { roleId, expectedRoleId } = parse(assignBody, input);
  return prisma.$transaction(async (tx) => {
    const target = await lockStaff(tx, staffId);
    guardTarget(actor, access, target, { self: "You can't change your own role." });
    await guardOutrank(tx, access, target);
    if ((target.adminRole?.id ?? null) !== expectedRoleId)
      throw conflict("This staff member's role changed in another session. Reload and try again.");
    let role = null;
    if (roleId !== null) {
      role = await tx.adminRole.findUnique({ where: { id: roleId }, select: { id: true, name: true, active: true, permissions: { select: { permission: { select: { key: true } } } } } });
      if (!role) throw new HttpError(422, "Choose an existing role.", { roleId: ["That role no longer exists."] });
      if (!role.active) throw new HttpError(422, "Choose an active role.", { roleId: ["Inactive roles can't be assigned."] });
      // Never let someone hand out access beyond their own.
      guardGrant(access, role.permissions.map((p) => p.permission.key));
    }
    const user = await tx.user.update({ where: { id: staffId }, data: { adminRoleId: roleId }, select: staffSelect });
    const from = target.adminRole?.name, to = role?.name;
    await audit(tx, {
      actor,
      req,
      action: roleId === null ? "assignment.remove" : from ? "assignment.change" : "assignment.assign",
      targetType: "staff",
      targetId: staffId,
      summary: roleId === null ? `Removed role ${from} from ${name(user)}` : from ? `Changed ${name(user)} from ${from} to ${to}` : `Assigned ${to} to ${name(user)}`,
      detail: { from: target.adminRole?.id ?? null, to: roleId },
    });
    return user;
  });
}
