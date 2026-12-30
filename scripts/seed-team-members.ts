import "dotenv/config";
import { existsSync } from "node:fs";
import path from "node:path";
import type { PrismaClient } from "../generated/prisma/client";
import { createPrismaClient } from "../lib/create-prisma-client.js";
import { lockDatabaseKey } from "../lib/database-locks.js";
import { equalsInsensitive } from "../lib/database-query.js";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL must be configured.");

const target = process.env.TEAM_SEED_TARGET;
if (target !== "local" && target !== "production") {
  throw new Error("Set TEAM_SEED_TARGET to local or production before running the team seed.");
}

const databaseHost = new URL(connectionString).hostname.toLowerCase();
if (target === "local" && !["localhost", "127.0.0.1", "::1"].includes(databaseHost)) {
  throw new Error("Local team seeding is restricted to a localhost database.");
}

const saifEmailOverride = process.env.TEAM_SEED_SAIF_EMAIL;
const saifLinkedInOverride = process.env.TEAM_SEED_SAIF_LINKEDIN;
if (target === "production" && (saifEmailOverride || saifLinkedInOverride)) {
  throw new Error("Local Saif contact overrides are not accepted for production seeding.");
}

const saifContacts = target === "production"
  ? { email: null, linkedInUrl: null }
  : {
      email: saifEmailOverride || null,
      linkedInUrl: saifLinkedInOverride || null,
    };

if (saifContacts.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(saifContacts.email)) {
  throw new Error("TEAM_SEED_SAIF_EMAIL must be a valid email address.");
}
if (saifContacts.linkedInUrl) {
  const linkedInUrl = new URL(saifContacts.linkedInUrl);
  if (linkedInUrl.protocol !== "https:") {
    throw new Error("TEAM_SEED_SAIF_LINKEDIN must use HTTPS.");
  }
}

type SeedProfile = {
  seedKey: string;
  name: string;
  position: string;
  department: string;
  image: string;
  bio: string;
  displayOrder: number;
  isCeo: boolean;
  email?: string | null;
  linkedInUrl?: string | null;
};

const profiles: SeedProfile[] = [
  {
    seedKey: "globaltech-core-ceo-v1",
    name: "Sanjaya Rauniyar",
    position: "Chief Executive Officer",
    department: "Leadership & Management",
    image: "/ceoimage3.png",
    bio: "Leads GlobalTech with a focus on practical technology and lasting client relationships.",
    displayOrder: 0,
    isCeo: true,
  },
  {
    seedKey: "globaltech-core-ranjit-v1",
    name: "Ranjit",
    position: "Senior Software Engineer & Database Administrator",
    department: "Leadership & Management",
    image: "/leadershipimage01.png",
    bio: "Guides software development and database management, with attention to performance, data integrity and reliability.",
    displayOrder: 10,
    isCeo: false,
    email: null,
    linkedInUrl: null,
  },
  {
    seedKey: "globaltech-core-prakash-khadka-v1",
    name: "Prakash Khadka",
    position: ".NET Developer",
    department: "Research & Development",
    image: "/teammember01.jpeg",
    bio: "Builds business applications with .NET, focusing on clean, reliable and maintainable code.",
    displayOrder: 0,
    isCeo: false,
    email: "Khadkapradip081@gmail.com",
    linkedInUrl: "https://www.linkedin.com/in/prakashkhadka2003",
  },
  {
    seedKey: "globaltech-core-bikash-gupta-v1",
    name: "Bikash Gupta",
    position: "Mid-Senior Web Developer",
    department: "Research & Development",
    image: "/teammember02.png",
    bio: "Develops responsive web applications, turning business needs into clear and dependable online experiences.",
    displayOrder: 10,
    isCeo: false,
    email: "hello@codewithbikesh.com",
    linkedInUrl: "https://www.linkedin.com/in/codewithbikesh/",
  },
  {
    seedKey: "globaltech-core-gynandra-sha-v1",
    name: "Gynandra Sha",
    position: "Full Stack Developer",
    department: "Research & Development",
    image: "/teammember03.png",
    bio: "Works across front end and back end to build practical, user-friendly web solutions.",
    displayOrder: 20,
    isCeo: false,
    email: "hello@gynandra.com",
  },
  {
    seedKey: "globaltech-core-saif-ahamad-v1",
    name: "Saif Ahamad",
    position: "AI Developer",
    department: "Research & Development",
    image: "/teammember04.png",
    bio: "Builds AI agents for OMS software, helping teams automate routine tasks and work with business data more efficiently.",
    displayOrder: 30,
    isCeo: false,
    ...saifContacts,
  },
];

for (const profile of profiles) {
  const imagePath = path.join(process.cwd(), "public", profile.image.slice(1));
  if (!existsSync(imagePath)) {
    throw new Error(`Required team image is missing: ${profile.image}`);
  }
}

const prisma = createPrismaClient(connectionString) as unknown as PrismaClient;

async function seedProfiles() {
  return prisma.$transaction(async (tx) => {
    await lockDatabaseKey(tx, "team-seed");
    const actions: string[] = [];
    const departmentOrders = new Map<string, number>();

    for (const profile of profiles) {
      const seeded = await tx.teamMember.findUnique({
        where: { seedKey: profile.seedKey },
        select: { id: true, name: true },
      });
      if (seeded) {
        actions.push(`kept ${seeded.name} and its current admin values`);
        continue;
      }

      const matches = await tx.teamMember.findMany({
        where: { name: equalsInsensitive(profile.name) },
        orderBy: { id: "asc" },
        select: { id: true, department: true, seedKey: true },
      });
      const existing = matches.find((member) => member.department === profile.department) ?? matches[0] ?? null;
      if (existing?.seedKey) {
        throw new Error(`${profile.name} already uses a different seed key; no profiles were changed.`);
      }

      let departmentOrder = departmentOrders.get(profile.department);
      if (departmentOrder === undefined) {
        const department = await tx.teamMember.findFirst({
          where: { department: profile.department },
          orderBy: [{ departmentOrder: "asc" }, { id: "asc" }],
          select: { departmentOrder: true },
        });
        if (department) departmentOrder = department.departmentOrder;
        else if (profile.department === "Leadership & Management") departmentOrder = 0;
        else {
          const maximum = await tx.teamMember.aggregate({ _max: { departmentOrder: true } });
          departmentOrder = (maximum._max.departmentOrder ?? 0) + 10;
        }
        departmentOrders.set(profile.department, departmentOrder);
      }
      if (departmentOrder === undefined) throw new Error(`Unable to determine department order for ${profile.department}.`);

      if (profile.isCeo) {
        await lockDatabaseKey(tx, "team-ceo");
        await tx.teamMember.updateMany({
          where: { isCeo: true, ...(existing ? { id: { not: existing.id } } : {}) },
          data: { isCeo: false },
        });
      }

      const data = {
        ...profile,
        departmentOrder,
        published: true,
      };
      if (existing) {
        await tx.teamMember.update({ where: { id: existing.id }, data });
        actions.push(`updated ${profile.name}`);
      } else {
        await tx.teamMember.create({ data });
        actions.push(`created ${profile.name}`);
      }
    }

    return actions;
  });
}

seedProfiles()
  .then((actions) => {
    console.log(`Team seed target: ${target}`);
    for (const action of actions) console.log(`- ${action}`);
  })
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Unable to seed team profiles.");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
