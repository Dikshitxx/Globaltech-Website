import { databaseProvider } from "@/lib/database-provider";

/** MySQL uses the database's case-insensitive collation; PostgreSQL needs Prisma's explicit mode. */
function queryProvider(provider) {
  return provider ?? (process.env.DATABASE_URL ? databaseProvider() : "postgresql");
}

/** @param {string} value @param {"postgresql"|"mysql"} [provider] @returns {{contains: string, mode?: "insensitive"}} */
export function containsInsensitive(value, provider) {
  return queryProvider(provider) === "postgresql"
    ? { contains: value, mode: "insensitive" }
    : { contains: value };
}

/** @param {string} value @param {"postgresql"|"mysql"} [provider] @returns {{equals: string, mode?: "insensitive"}} */
export function equalsInsensitive(value, provider) {
  return queryProvider(provider) === "postgresql"
    ? { equals: value, mode: "insensitive" }
    : { equals: value };
}
