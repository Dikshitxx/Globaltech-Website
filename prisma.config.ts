import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "app/admin/schema.prisma",
  migrations: { path: "app/admin/migrations" },
  datasource: { url: env("DATABASE_URL") },
});
