import "server-only";
import type { PrismaClient } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const db = prisma as unknown as PrismaClient;

export type PublicTechnologyPartner = {
  slug: string;
  name: string;
  logo: string;
  logoAlt: string;
};

export async function getActiveTechnologyPartners(): Promise<PublicTechnologyPartner[]> {
  return db.technologyPartner.findMany({
    where: { active: true },
    orderBy: [{ position: "asc" }, { slug: "asc" }],
    select: { slug: true, name: true, logo: true, logoAlt: true },
  });
}
