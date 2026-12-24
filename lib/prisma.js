import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis;

function getClient() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL must be configured before querying the admin database.");
  if (!globalForPrisma.adminPrisma) {
    const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
    globalForPrisma.adminPrisma = new PrismaClient({
      adapter,
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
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
