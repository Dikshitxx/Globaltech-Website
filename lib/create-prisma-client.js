import { PrismaClient as PostgreSqlClient } from "@/generated/prisma/client";
import { PrismaClient as MySqlClient } from "@/generated/prisma-mysql/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { databaseProvider } from "@/lib/database-provider";

export function createPrismaClient(connectionString = process.env.DATABASE_URL) {
  const provider = databaseProvider(connectionString);
  const adapter = provider === "mysql"
    ? new PrismaMariaDb(connectionString)
    : new PrismaPg({ connectionString });
  const Client = provider === "mysql" ? MySqlClient : PostgreSqlClient;

  return new Client({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}
