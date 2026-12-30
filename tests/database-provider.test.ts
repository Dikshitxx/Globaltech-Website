import assert from "node:assert/strict";
import test from "node:test";
import { databaseProvider } from "../lib/database-provider.js";
import { containsInsensitive, equalsInsensitive } from "../lib/database-query.js";

test("database URLs select only the supported Prisma providers", () => {
  assert.equal(databaseProvider("postgresql://user:pass@localhost:5432/site"), "postgresql");
  assert.equal(databaseProvider("postgres://user:pass@localhost:5432/site"), "postgresql");
  assert.equal(databaseProvider("mysql://user:pass@localhost:3306/site"), "mysql");
  assert.throws(() => databaseProvider("sqlite://local.db"), /postgresql.*mysql/i);
  assert.throws(() => databaseProvider("not-a-url"), /valid PostgreSQL or MySQL/i);
});

test("case-insensitive search uses provider-supported Prisma filters", () => {
  assert.deepEqual(containsInsensitive("GlobalTech", "postgresql"), {
    contains: "GlobalTech",
    mode: "insensitive",
  });
  assert.deepEqual(equalsInsensitive("GlobalTech", "postgresql"), {
    equals: "GlobalTech",
    mode: "insensitive",
  });
  assert.deepEqual(containsInsensitive("GlobalTech", "mysql"), { contains: "GlobalTech" });
  assert.deepEqual(equalsInsensitive("GlobalTech", "mysql"), { equals: "GlobalTech" });
});
