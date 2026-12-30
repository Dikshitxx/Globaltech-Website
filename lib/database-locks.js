import { Prisma } from "@/generated/prisma/client";
import { databaseProvider } from "@/lib/database-provider";

const tables = Object.freeze({
  refreshToken: "RefreshToken",
  user: "User",
  adminRole: "AdminRole",
  databaseLock: "DatabaseLock",
});

function quoteIdentifier(value) {
  return databaseProvider() === "mysql" ? `\`${value}\`` : `"${value}"`;
}

export function lockRow(tx, table, key, column = "id") {
  const tableName = tables[table];
  if (!tableName || (column !== "id" && !(table === "databaseLock" && column === "key"))) {
    throw new Error("Unsupported database lock target.");
  }
  const tableSql = Prisma.raw(quoteIdentifier(tableName));
  const columnSql = Prisma.raw(quoteIdentifier(column));
  return tx.$queryRaw(Prisma.sql`SELECT ${columnSql} FROM ${tableSql} WHERE ${columnSql} = ${key} FOR UPDATE`);
}

export async function lockDatabaseKey(tx, key) {
  await tx.databaseLock.upsert({ where: { key }, update: {}, create: { key } });
  return lockRow(tx, "databaseLock", key, "key");
}
