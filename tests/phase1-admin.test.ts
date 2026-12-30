import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import test from "node:test";
import type { PrismaClient } from "../generated/prisma/client";

const mysqlTestDatabaseUrl = process.env.PHASE4_MYSQL_TEST_DATABASE_URL;
const testDatabaseUrl = mysqlTestDatabaseUrl || process.env.PHASE4_TEST_DATABASE_URL || process.env.PHASE1_TEST_DATABASE_URL;
if (testDatabaseUrl) {
  const target = new URL(testDatabaseUrl);
  const expectedDatabase = mysqlTestDatabaseUrl ? "globaltech_mysql_test" : process.env.PHASE4_TEST_DATABASE_URL ? "globaltech_phase4_test" : "globaltech_phase1_test";
  if (target.pathname.slice(1) !== expectedDatabase || !["127.0.0.1", "localhost", "::1"].includes(target.hostname)) {
    throw new Error(`Test database URL must point to localhost and database ${expectedDatabase}.`);
  }
}

test("admin roles, assignments, staff, profile and password APIs enforce access and persist changes", { skip: !testDatabaseUrl }, async (t) => {
  process.env.DATABASE_URL = testDatabaseUrl!;
  const [{ prisma }, bcrypt, roleRoutes, roleDetailRoutes, assignmentRoutes, assignmentDetailRoutes, staffRoutes, staffDetailRoutes, staffStatusRoutes, profileRoutes, passwordRoutes, accessRoutes, uploadRoutes, teamImageRoutes, testimonialImageRoutes] = await Promise.all([
    import("../lib/prisma.js"),
    import("bcryptjs"),
    import("../app/api/v1/admin/roles/route.js"),
    import("../app/api/v1/admin/roles/[id]/route.js"),
    import("../app/api/v1/admin/assignments/route.js"),
    import("../app/api/v1/admin/assignments/[id]/route.js"),
    import("../app/api/v1/admin/staff/route.js"),
    import("../app/api/v1/admin/staff/[id]/route.js"),
    import("../app/api/v1/admin/staff/[id]/status/route.js"),
    import("../app/api/v1/admin/profile/route.js"),
    import("../app/api/v1/admin/password/route.js"),
    import("../app/api/v1/admin/access/route.js"),
    import("../app/api/v1/admin/images/[module]/route.js"),
    import("../app/api/v1/admin/team-members/images/route.js"),
    import("../app/api/v1/admin/testimonials/images/route.js"),
  ]);
  const db = prisma as unknown as PrismaClient;
  t.after(() => db.$disconnect());
  const suffix = randomUUID().slice(0, 8);
  const password = "Initial!Password2026";
  const phoneNumber = () => `9812${String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0")}`;

  async function user({ superAdmin = false, adminRoleId = null, firstName = "Phase", email = `${randomUUID()}@example.test` }: {
    superAdmin?: boolean;
    adminRoleId?: number | null;
    firstName?: string;
    email?: string;
  } = {}) {
    const number = phoneNumber();
    return db.user.create({
      data: {
        firstName,
        lastName: "Tester",
        email,
        countryCode: "+977",
        number,
        phone: `+977${number}`,
        passwordHash: await bcrypt.default.hash(password, 4),
        role: "ADMIN",
        isVerified: true,
        staffActive: true,
        isSuperAdmin: superAdmin,
        adminRoleId,
      },
    });
  }

  async function session(userId: number) {
    const token = randomBytes(32).toString("base64url");
    await db.refreshToken.create({
      data: {
        hash: createHash("sha256").update(token).digest("hex"),
        userId,
        family: randomUUID().replace(/-/g, ""),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    return token;
  }

  function request(path: string, method: string, token: string | null, body?: unknown) {
    return new Request(`http://localhost/api/v1/${path}`, {
      method,
      headers: {
        origin: "http://localhost",
        ...(token ? { cookie: `globaltech_admin_session=${token}` } : {}),
        ...(body === undefined ? {} : { "content-type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  }

  const context = (id: number) => ({ params: Promise.resolve({ id: String(id) }) });
  const crossOriginWrite = await roleRoutes.POST(new Request("http://localhost/api/v1/admin/roles", {
    method: "POST",
    headers: { origin: "https://attacker.example", "content-type": "application/json" },
    body: JSON.stringify({ name: "Rejected cross-origin role" }),
  }));
  assert.equal(crossOriginWrite.status, 403);
  const roleNone = await db.adminRole.create({ data: { name: `Phase1 Empty ${suffix}` } });
  const admin = await user({ superAdmin: true });
  const adminToken = await session(admin.id);
  const limited = await user({ adminRoleId: roleNone.id });
  const limitedToken = await session(limited.id);

  const createRole = await roleRoutes.POST(request("admin/roles", "POST", adminToken, {
    name: `Phase1 Products ${suffix}`,
    description: "Isolated API test role",
    active: true,
    permissions: ["products.view", "products.create"],
  }));
  assert.equal(createRole.status, 200);
  const createdRoleBody = await createRole.json();
  const roleId = createdRoleBody.role.id as number;
  const savedRole = await db.adminRole.findUniqueOrThrow({
    where: { id: roleId },
    include: { permissions: { include: { permission: true } } },
  });
  assert.deepEqual(savedRole.permissions.map((row) => row.permission.key).sort(), ["products.create", "products.view"]);
  assert.equal((await roleRoutes.POST(request("admin/roles", "POST", adminToken, {
    name: `Phase1 Products ${suffix}`, description: null, active: true, permissions: [],
  }))).status, 422);

  const updatedRole = await roleDetailRoutes.PUT(request(`admin/roles/${roleId}`, "PUT", adminToken, {
    name: `Phase1 Products Updated ${suffix}`,
    description: "Updated in the isolated test database",
    active: true,
    permissions: ["products.view", "products.create"],
  }), context(roleId));
  assert.equal(updatedRole.status, 200);

  const target = await user({ firstName: "Assignment" });
  const assign = await assignmentDetailRoutes.PUT(request(`admin/assignments/${target.id}`, "PUT", adminToken, {
    roleId, expectedRoleId: null,
  }), context(target.id));
  assert.equal(assign.status, 200);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: target.id } })).adminRoleId, roleId);

  const assignmentList = await assignmentRoutes.GET(request("admin/assignments", "GET", adminToken));
  assert.equal(assignmentList.status, 200);
  assert.ok((await assignmentList.json()).rows.some((row: { id: number }) => row.id === target.id));

  const targetToken = await session(target.id);
  const access = await accessRoutes.GET(request("admin/access", "GET", targetToken));
  assert.equal(access.status, 200);
  const accessBody = await access.json();
  assert.ok(accessBody.access.permissions.includes("products.view"));
  assert.ok(accessBody.access.permissions.includes("products.create"));

  const authorizedUpload = await uploadRoutes.POST(
    new Request("http://localhost/api/v1/admin/images/products?mode=create", {
      method: "POST",
      headers: { origin: "http://localhost", cookie: `globaltech_admin_session=${targetToken}`, "content-type": "image/png" },
      body: Buffer.from("not-an-image"),
    }),
    { params: Promise.resolve({ module: "products" }) },
  );
  assert.equal(authorizedUpload.status, 422);

  const profilePhotoUpload = await uploadRoutes.POST(
    new Request("http://localhost/api/v1/admin/images/profile", {
      method: "POST",
      headers: { origin: "http://localhost", cookie: `globaltech_admin_session=${limitedToken}`, "content-type": "image/png" },
      body: Buffer.from("not-an-image"),
    }),
    { params: Promise.resolve({ module: "profile" }) },
  );
  assert.equal(profilePhotoUpload.status, 422);

  const unknownUpload = await uploadRoutes.POST(
    new Request("http://localhost/api/v1/admin/images/unknown?mode=create", {
      method: "POST",
      headers: { origin: "http://localhost", cookie: `globaltech_admin_session=${adminToken}`, "content-type": "image/png" },
      body: Buffer.from("not-an-image"),
    }),
    { params: Promise.resolve({ module: "unknown" }) },
  );
  assert.equal(unknownUpload.status, 422);

  const teamUpload = await teamImageRoutes.POST(request("admin/team-members/images?mode=create", "POST", limitedToken));
  const testimonialUpload = await testimonialImageRoutes.POST(request("admin/testimonials/images?mode=create&field=avatar", "POST", limitedToken));
  assert.equal(teamUpload.status, 403);
  assert.equal(testimonialUpload.status, 403);

  const unauthorizedTarget = await user({ firstName: "Unauthorized" });
  const unauthorizedUpload = await uploadRoutes.POST(
    new Request("http://localhost/api/v1/admin/images/products?mode=create", {
      method: "POST",
      headers: { origin: "http://localhost", cookie: `globaltech_admin_session=${limitedToken}`, "content-type": "image/png" },
      body: Buffer.from("not-an-image"),
    }),
    { params: Promise.resolve({ module: "products" }) },
  );
  assert.equal(unauthorizedUpload.status, 403);
  for (const uploadModule of ["clients", "pages", "blog"]) {
    const moduleUpload = await uploadRoutes.POST(
      new Request(`http://localhost/api/v1/admin/images/${uploadModule}?mode=create`, {
        method: "POST",
        headers: { origin: "http://localhost", cookie: `globaltech_admin_session=${limitedToken}`, "content-type": "image/png" },
        body: Buffer.from("not-an-image"),
      }),
      { params: Promise.resolve({ module: uploadModule }) },
    );
    assert.equal(moduleUpload.status, 403, `${uploadModule} uploads require their matching create permission`);
  }
  const unauthorizedAssign = await assignmentDetailRoutes.PUT(request(`admin/assignments/${unauthorizedTarget.id}`, "PUT", limitedToken, {
    roleId, expectedRoleId: null,
  }), context(unauthorizedTarget.id));
  assert.equal(unauthorizedAssign.status, 403);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: unauthorizedTarget.id } })).adminRoleId, null);

  const conflictDelete = await roleDetailRoutes.DELETE(request(`admin/roles/${roleId}`, "DELETE", adminToken), context(roleId));
  assert.equal(conflictDelete.status, 409);
  const removeAssignment = await assignmentDetailRoutes.PUT(request(`admin/assignments/${target.id}`, "PUT", adminToken, {
    roleId: null, expectedRoleId: roleId,
  }), context(target.id));
  assert.equal(removeAssignment.status, 200);
  const deleteRole = await roleDetailRoutes.DELETE(request(`admin/roles/${roleId}`, "DELETE", adminToken), context(roleId));
  assert.equal(deleteRole.status, 200);

  const staffCreate = await staffRoutes.POST(request("admin/staff", "POST", adminToken, {
    firstName: "Created",
    lastName: "Staff",
    email: `${randomUUID()}@example.test`,
    countryCode: "+977",
    number: phoneNumber(),
    password,
    confirmPassword: password,
    avatarUrl: null,
    active: true,
  }));
  assert.equal(staffCreate.status, 200);
  const staffBody = await staffCreate.json();
  const staffId = staffBody.user.id as number;
  assert.equal("passwordHash" in staffBody.user, false);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: staffId } })).role, "ADMIN");
  const staffEdit = await staffDetailRoutes.PATCH(request(`admin/staff/${staffId}`, "PATCH", adminToken, {
    firstName: "Updated",
    lastName: "Staff",
    email: staffBody.user.email,
    countryCode: staffBody.user.countryCode,
    number: staffBody.user.number,
    avatarUrl: null,
  }), context(staffId));
  assert.equal(staffEdit.status, 200);
  assert.equal((await (await staffDetailRoutes.GET(request(`admin/staff/${staffId}`, "GET", adminToken), context(staffId))).json()).user.firstName, "Updated");
  const staffStatus = await staffStatusRoutes.PUT(request(`admin/staff/${staffId}/status`, "PUT", adminToken, { active: false }), context(staffId));
  assert.equal(staffStatus.status, 200);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: staffId } })).staffActive, false);

  const profileUser = await user({ firstName: "Profile" });
  const profileToken = await session(profileUser.id);
  const noSession = await profileRoutes.PATCH(request("admin/profile", "PATCH", null, {
    firstName: "No", lastName: "Session", countryCode: "+977", number: "9812345678",
  }));
  assert.equal(noSession.status, 401);
  const profileNumber = phoneNumber();
  const profileUpdate = await profileRoutes.PATCH(request("admin/profile", "PATCH", profileToken, {
    firstName: "Saved", lastName: "Profile", countryCode: "+977", number: profileNumber,
  }));
  assert.equal(profileUpdate.status, 200);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: profileUser.id } })).firstName, "Saved");
  const invalidPhone = await profileRoutes.PATCH(request("admin/profile", "PATCH", profileToken, {
    firstName: "Invalid", lastName: "Phone", countryCode: "+977", number: "1234",
  }));
  assert.equal(invalidPhone.status, 422);

  const secondProfileSession = await session(profileUser.id);
  const wrongPassword = await passwordRoutes.POST(request("admin/password", "POST", profileToken, {
    currentPassword: "incorrect", password: "New!Password2026", confirmPassword: "New!Password2026",
  }));
  assert.equal(wrongPassword.status, 422);
  const passwordChange = await passwordRoutes.POST(request("admin/password", "POST", profileToken, {
    currentPassword: password, password: "New!Password2026", confirmPassword: "New!Password2026",
  }));
  assert.equal(passwordChange.status, 200);
  const savedPasswordHash = (await db.user.findUniqueOrThrow({ where: { id: profileUser.id } })).passwordHash;
  assert.equal(await bcrypt.default.compare("New!Password2026", savedPasswordHash), true);
  const secondSessionHash = createHash("sha256").update(secondProfileSession).digest("hex");
  assert.ok((await db.refreshToken.findUniqueOrThrow({ where: { hash: secondSessionHash } })).revokedAt);
  assert.equal((await passwordRoutes.POST(request("admin/password", "POST", profileToken, {
    currentPassword: "wrong-after-change", password: "Third!Password2026", confirmPassword: "Third!Password2026",
  }))).status, 422);
  assert.ok(suffix.length > 0);
});
