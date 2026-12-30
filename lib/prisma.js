import { createPrismaClient } from "@/lib/create-prisma-client";

const globalForPrisma = globalThis;

function getClient() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL must be configured before querying the admin database.");
  if (!globalForPrisma.adminPrisma) {
    globalForPrisma.adminPrisma = createPrismaClient(process.env.DATABASE_URL);
  }
  return globalForPrisma.adminPrisma;
}

export const prisma = new Proxy(
  {},
  {
    get(_target, property) {
      const client = getClient();
      const value = Reflect.get(client, property, client);
      return typeof value === "function" ? value.bind(client) : value;
    },
  },
);
