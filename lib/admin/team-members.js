import { HttpError, parse } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { audit } from "./rbac.js";
import { teamMemberBody, teamMemberIdSchema } from "./team-member-policies.js";

const missing = () => new HttpError(404, "Team member not found.");
const CEO_ASSIGNMENT_LOCK_KEY = 76018342;

const teamMemberSelect = {
  id: true,
  name: true,
  position: true,
  department: true,
  departmentOrder: true,
  isCeo: true,
  image: true,
  bio: true,
  email: true,
  linkedInUrl: true,
  whatsapp: true,
  displayOrder: true,
  published: true,
  createdAt: true,
  updatedAt: true,
};

export async function listAdminTeamMembers({ q = "", status = "all" } = {}) {
  return prisma.teamMember.findMany({
    where: {
      ...(status === "published" ? { published: true } : status === "unpublished" ? { published: false } : {}),
      ...(q ? { OR: [
        { name: { contains: q, mode: "insensitive" } },
        { position: { contains: q, mode: "insensitive" } },
        { department: { contains: q, mode: "insensitive" } },
      ] } : {}),
    },
    orderBy: [{ departmentOrder: "asc" }, { department: "asc" }, { displayOrder: "asc" }, { id: "asc" }],
    select: teamMemberSelect,
  });
}

export async function getAdminTeamMember(idInput) {
  const id = parse(teamMemberIdSchema, idInput);
  const member = await prisma.teamMember.findUnique({ where: { id }, select: teamMemberSelect });
  if (!member) throw missing();
  return member;
}

export async function saveAdminTeamMember(req, user, idInput, input) {
  const value = parse(teamMemberBody, input);
  const id = idInput === undefined ? null : parse(teamMemberIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const existing = id
      ? await tx.teamMember.findUnique({ where: { id }, select: { id: true, name: true, published: true } })
      : null;
    if (id && !existing) throw missing();
    let departmentOrder = value.departmentOrder;
    if (departmentOrder === undefined) {
      const currentDepartment = await tx.teamMember.findFirst({
        where: { department: value.department },
        orderBy: [{ departmentOrder: "asc" }, { id: "asc" }],
        select: { departmentOrder: true },
      });
      if (currentDepartment) departmentOrder = currentDepartment.departmentOrder;
      else {
        const max = await tx.teamMember.aggregate({ _max: { departmentOrder: true } });
        departmentOrder = (max._max.departmentOrder ?? 0) + 10;
      }
    }
    const data = {
      name: value.name,
      position: value.position,
      department: value.department,
      departmentOrder,
      image: value.image || null,
      bio: value.bio || null,
      email: value.email || null,
      linkedInUrl: value.linkedInUrl || null,
      whatsapp: value.whatsapp || null,
      displayOrder: value.displayOrder,
      ...(value.isCeo === undefined ? {} : { isCeo: value.isCeo }),
      ...(value.published === undefined ? {} : { published: value.published }),
    };
    await tx.teamMember.updateMany({
      where: { department: value.department },
      data: { departmentOrder },
    });
    if (value.isCeo) {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(${CEO_ASSIGNMENT_LOCK_KEY}::bigint)::text`;
      await tx.teamMember.updateMany({
        where: { isCeo: true, ...(id ? { id: { not: id } } : {}) },
        data: { isCeo: false },
      });
    }
    const member = existing
      ? await tx.teamMember.update({ where: { id }, data, select: { id: true, name: true, published: true } })
      : await tx.teamMember.create({ data: { ...data, isCeo: value.isCeo ?? false, published: value.published ?? false }, select: { id: true, name: true, published: true } });
    await audit(tx, {
      actor: user,
      req,
      action: existing ? "teamMember.update" : "teamMember.create",
      targetType: "teamMember",
      targetId: member.id,
      summary: `${existing ? "Updated" : "Created"} team member “${member.name}”`,
    });
    return member;
  });
}

export async function setAdminTeamMemberPublished(req, user, idInput, published) {
  const id = parse(teamMemberIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const existing = await tx.teamMember.findUnique({ where: { id }, select: { name: true } });
    if (!existing) throw missing();
    const member = await tx.teamMember.update({ where: { id }, data: { published }, select: { id: true, published: true } });
    await audit(tx, {
      actor: user,
      req,
      action: published ? "teamMember.publish" : "teamMember.unpublish",
      targetType: "teamMember",
      targetId: id,
      summary: `${published ? "Published" : "Unpublished"} team member “${existing.name}”`,
    });
    return member;
  });
}

export async function deleteAdminTeamMember(req, user, idInput) {
  const id = parse(teamMemberIdSchema, idInput);
  return prisma.$transaction(async (tx) => {
    const member = await tx.teamMember.findUnique({ where: { id }, select: { id: true, name: true } });
    if (!member) throw missing();
    await audit(tx, {
      actor: user,
      req,
      action: "teamMember.delete",
      targetType: "teamMember",
      targetId: id,
      summary: `Deleted team member “${member.name}”`,
    });
    await tx.teamMember.delete({ where: { id } });
    return { id };
  });
}
