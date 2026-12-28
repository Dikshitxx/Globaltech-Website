import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const db = prisma as unknown as PrismaClient;

export async function getPublishedTeamMembers() {
  return db.teamMember.findMany({
    where: { published: true },
    orderBy: [{ departmentOrder: "asc" }, { department: "asc" }, { displayOrder: "asc" }, { id: "asc" }],
    select: {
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
    },
  });
}
