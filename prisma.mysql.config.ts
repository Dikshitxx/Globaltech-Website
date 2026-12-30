import dotenv from "dotenv";
import { defineConfig, env } from "prisma/config";

dotenv.config({ path: ".env.mysql.local" });

export default defineConfig({
  schema: "app/admin/schema.mysql.prisma",
  migrations: { path: "app/admin/migrations-mysql" },
  datasource: { url: env("MYSQL_DATABASE_URL") },
});
