import "dotenv/config";
import type { PrismaClient } from "../generated/prisma/client";
import { createPrismaClient } from "../lib/create-prisma-client.js";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL must be configured.");

const prisma = createPrismaClient(connectionString) as unknown as PrismaClient;

const partners = [
  {
    slug: "vmware",
    name: "VMware",
    logo: "/images/partners/vmware.png",
    logoAlt: "VMware Partner Professional logo",
    position: 10,
  },
  {
    slug: "microsoft",
    name: "Microsoft",
    logo: "/images/partners/microsoft.png",
    logoAlt: "Microsoft Partner logo",
    position: 20,
  },
  {
    slug: "sophos",
    name: "Sophos",
    logo: "/images/partners/sophos.png",
    logoAlt: "Sophos logo",
    position: 30,
  },
  {
    slug: "cisco",
    name: "Cisco",
    logo: "/images/partners/cisco.png",
    logoAlt: "Cisco Partner logo",
    position: 40,
  },
];

async function main() {
  const saved = await prisma.$transaction(async (tx) => {
    for (const partner of partners) {
      await tx.technologyPartner.upsert({
        where: { slug: partner.slug },
        update: {},
        create: partner,
      });
    }

    return tx.technologyPartner.findMany({
      where: { slug: { in: partners.map((partner) => partner.slug) } },
      select: { slug: true },
    });
  });

  if (saved.length !== partners.length) {
    throw new Error(`Expected ${partners.length} technology partners; found ${saved.length}.`);
  }

  console.log(`Ensured ${saved.length} technology partner records without changing existing records.`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Unable to seed technology partners.");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
