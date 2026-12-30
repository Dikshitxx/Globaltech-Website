export function databaseProvider(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) throw new Error("DATABASE_URL must be configured before querying the admin database.");

  let protocol;
  try {
    protocol = new URL(connectionString).protocol;
  } catch {
    throw new Error("DATABASE_URL must be a valid PostgreSQL or MySQL connection URL.");
  }

  if (protocol === "postgresql:" || protocol === "postgres:") return "postgresql";
  if (protocol === "mysql:") return "mysql";
  throw new Error("DATABASE_URL must use the postgresql:// or mysql:// protocol.");
}
