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

test("Phase 2 CMS APIs persist content, enforce permissions and expose only safe published content", { skip: !testDatabaseUrl }, async () => {
  process.env.DATABASE_URL = testDatabaseUrl!;
  const [prismaModule, pages, page, faqs, faq, homeLayout, contactSettings, smtpSettings, smtpTest, publicContent, settings] = await Promise.all([
    import("../lib/prisma.js"),
    import("../app/api/v1/admin/pages/route.js"),
    import("../app/api/v1/admin/pages/[id]/route.js"),
    import("../app/api/v1/admin/faqs/route.js"),
    import("../app/api/v1/admin/faqs/[id]/route.js"),
    import("../app/api/v1/admin/home-layout/route.js"),
    import("../app/api/v1/admin/settings/contact/route.js"),
    import("../app/api/v1/admin/settings/smtp/route.js"),
    import("../app/api/v1/admin/settings/smtp/test/route.js"),
    import("../lib/public-content.js"),
    import("../lib/site-settings.js"),
  ]);
  const db = prismaModule.prisma as unknown as PrismaClient;
  const suffix = randomUUID().slice(0, 8);
  const number = `98${String(Math.floor(Math.random() * 100_000_000)).padStart(8, "0")}`;
  const user = await db.user.create({
    data: {
      firstName: "CMS",
      lastName: "Tester",
      email: `${randomUUID()}@example.test`,
      phone: `+977${number}`,
      countryCode: "+977",
      number,
      passwordHash: "not-used-in-api-tests",
      role: "ADMIN",
      isSuperAdmin: true,
      isVerified: true,
      staffActive: true,
    },
  });
  const token = randomBytes(32).toString("base64url");
  await db.refreshToken.create({
    data: { hash: createHash("sha256").update(token).digest("hex"), userId: user.id, family: randomUUID().replace(/-/g, ""), expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
  });
  const request = (pathName: string, method: string, body?: unknown, authToken = token) => new Request(`http://localhost/api/v1/${pathName}`, {
    method,
    headers: { origin: "http://localhost", cookie: `globaltech_admin_session=${authToken}`, ...(body === undefined ? {} : { "content-type": "application/json" }) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const context = (id: number) => ({ params: Promise.resolve({ id: String(id) }) });
  const faqQuestion = `Phase 2 CMS test question ${suffix}?`;
  const deniedRole = await db.adminRole.create({ data: { name: `CMS denied ${suffix}` } });
  const deniedNumber = `97${String(Math.floor(Math.random() * 100_000_000)).padStart(8, "0")}`;
  const deniedUser = await db.user.create({
    data: {
      firstName: "Denied", lastName: "CMS", email: `${randomUUID()}@example.test`, phone: `+977${deniedNumber}`,
      countryCode: "+977", number: deniedNumber, passwordHash: "not-used-in-api-tests", role: "ADMIN",
      isVerified: true, staffActive: true, adminRoleId: deniedRole.id,
    },
  });
  const deniedToken = randomBytes(32).toString("base64url");
  await db.refreshToken.create({
    data: { hash: createHash("sha256").update(deniedToken).digest("hex"), userId: deniedUser.id, family: randomUUID().replace(/-/g, ""), expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
  });

  try {
    assert.equal((await pages.POST(request("admin/pages", "POST", {}, deniedToken), {})).status, 403);
    assert.equal((await pages.POST(request("admin/pages", "POST", {}), {})).status, 422);
    const pageSlug = `phase2-cms-${suffix}`;
    const pageInput = {
      title: "Phase 2 CMS test",
      slug: pageSlug,
      content: '<p><b>Safe content</b></p><script>alert(1)</script><p onclick="alert(2)">Paragraph</p>',
      published: false,
      showInFooter: true,
      metaTitle: null,
      metaDescription: null,
      metaKeywords: null,
      ogImage: null,
    };
    const draftResponse = await pages.POST(request("admin/pages", "POST", pageInput), {});
    assert.equal(draftResponse.status, 200);
    const draft = await draftResponse.json();
    assert.equal(draft.updatedById, user.id);
    assert.equal(await publicContent.getPublishedCustomPage(pageSlug), null);
    assert.equal((await page.PATCH(request(`admin/pages/${draft.id}`, "PATCH", { published: true }), context(draft.id))).status, 200);
    const publicPage = await publicContent.getPublishedCustomPage(pageSlug);
    assert.ok(publicPage);
    assert.match(publicPage.contentHtml, /<b>Safe content<\/b>/);
    assert.doesNotMatch(publicPage.contentHtml, /script|onclick/i);
    assert.equal((await pages.POST(request("admin/pages", "POST", pageInput), {})).status, 409);
    assert.equal((await pages.POST(request("admin/pages", "POST", { ...pageInput, slug: "blogs" }), {})).status, 422);

    const faqResponse = await faqs.POST(request("admin/faqs", "POST", {
      question: faqQuestion,
      answer: '<p><b>Safe answer</b> and <a href="https://example.test/help">help link</a><script>alert(1)</script></p>',
      category: "CMS Test",
      featured: true,
      published: true,
    }), {});
    assert.equal(faqResponse.status, 200);
    const createdFaq = await faqResponse.json();
    const publicFaqs = await publicContent.getPublicFaqs({ featuredOnly: true });
    const publicFaq = publicFaqs.find((item: { question: string }) => item.question === faqQuestion);
    assert.ok(publicFaq);
    assert.match(publicFaq.answerHtml, /<b>Safe answer<\/b>/);
    assert.match(publicFaq.answerHtml, /href="https:\/\/example\.test\/help"/);
    assert.doesNotMatch(publicFaq.answerHtml, /script/i);
    assert.equal((await faq.PUT(request(`admin/faqs/${createdFaq.id}`, "PUT", {
      question: `Updated ${faqQuestion}`, answer: "Updated answer", category: "CMS Test", featured: false, published: false,
    }), context(createdFaq.id))).status, 200);
    assert.equal(await publicContent.getPublicFaqs({ featuredOnly: true }).then((items: { question: string }[]) => items.some((item) => item.question === `Updated ${faqQuestion}`)), false);

    const initialLayout = await homeLayout.GET(request("admin/home-layout", "GET"), {});
    assert.equal(initialLayout.status, 200);
    const current = (await initialLayout.json()).items;
    assert.equal(current.length, 7);
    const reversed = [...current].reverse().map((item, index) => ({ key: item.key, visible: index !== 0 }));
    assert.equal((await homeLayout.PUT(request("admin/home-layout", "PUT", { items: reversed }), {})).status, 200);
    const savedLayout = await import("../lib/home-layout.js").then(({ readLayout }) => readLayout(db));
    assert.deepEqual(savedLayout.map((item: { key: string }) => item.key), reversed.map((item) => item.key));
    assert.equal(savedLayout[0].visible, false);

    const contactInput = {
      email: "cms-contact@example.test", phone: "+977 123", whatsapp: "977123", hours: "Sun-Fri", address: "Test address",
      mapUrl: "https://example.test/map", mapEmbed: '<iframe src="https://www.google.com/maps/embed?pb=test"></iframe>',
      instagram: "", facebook: "", tiktok: "", youtube: "", formEnabled: false, autoReply: false, notifyEmail: "",
    };
    const savedContact = await contactSettings.PUT(request("admin/settings/contact", "PUT", contactInput), {});
    assert.equal(savedContact.status, 200);
    assert.equal((await settings.readContactSettings()).email, contactInput.email);
    assert.equal((await settings.readContactSettings()).formEnabled, false);

    const priorEncryptionKey = process.env.RECAPTCHA_ENCRYPTION_KEY;
    process.env.RECAPTCHA_ENCRYPTION_KEY = "phase-two-cms-test-encryption-secret-32-bytes-minimum";
    try {
      const smtpResponse = await smtpSettings.PUT(request("admin/settings/smtp", "PUT", {
        useEnvironment: false,
        host: "smtp.example.test",
        port: 587,
        secure: false,
        username: "mailer@example.test",
        password: "cms-test-smtp-password",
        fromAddress: "GlobalTech <mailer@example.test>",
      }), {});
      assert.equal(smtpResponse.status, 200);
      const smtpBody = await smtpResponse.json();
      assert.equal(smtpBody.settings.hasPassword, true);
      assert.equal("password" in smtpBody.settings, false);
      assert.equal("passwordEncrypted" in smtpBody.settings, false);
      const savedSmtp = await db.smtpSettings.findUniqueOrThrow({ where: { id: 1 } });
      assert.ok(savedSmtp.passwordEncrypted);
      assert.doesNotMatch(savedSmtp.passwordEncrypted, /cms-test-smtp-password/);
      assert.equal(settings.decryptSmtpPassword(savedSmtp.passwordEncrypted), "cms-test-smtp-password");
      assert.equal((await smtpTest.POST(request("admin/settings/smtp/test", "POST", { to: "invalid" }), {})).status, 422);

      const savedEnv = Object.fromEntries(["SMTP_HOST", "SMTP_PORT", "SMTP_SECURE", "SMTP_USER", "SMTP_PASS", "MAIL_FROM"].map((key) => [key, process.env[key]]));
      process.env.SMTP_HOST = "smtp-fallback.example.test";
      process.env.SMTP_PORT = "587";
      process.env.SMTP_SECURE = "false";
      process.env.SMTP_USER = "fallback@example.test";
      process.env.SMTP_PASS = "fallback-password";
      process.env.MAIL_FROM = "fallback@example.test";
      const fallbackResponse = await smtpSettings.PUT(request("admin/settings/smtp", "PUT", {
        useEnvironment: true, host: "", port: 587, secure: false, username: "", password: "", fromAddress: "",
      }), {});
      assert.equal(fallbackResponse.status, 200);
      assert.equal((await fallbackResponse.json()).settings.source, "environment");
      await import("../lib/site-settings.js").then(async ({ getEffectiveSmtpConfig }) => {
        const effective = await getEffectiveSmtpConfig();
        assert.equal(effective.status, "ready");
        if (effective.status === "ready") assert.equal(effective.source, "environment");
      });
      for (const [key, value] of Object.entries(savedEnv)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }

      for (const key of ["SMTP_HOST", "SMTP_PORT", "SMTP_SECURE", "SMTP_USER", "SMTP_PASS", "MAIL_FROM"]) {
        delete process.env[key];
      }
      for (let attempt = 0; attempt < 5; attempt += 1) {
        assert.equal((await smtpTest.POST(request("admin/settings/smtp/test", "POST", { to: "test@example.test" }), {})).status, 409);
      }
      assert.equal((await smtpTest.POST(request("admin/settings/smtp/test", "POST", { to: "test@example.test" }), {})).status, 429);
      for (const [key, value] of Object.entries(savedEnv)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    } finally {
      if (priorEncryptionKey === undefined) delete process.env.RECAPTCHA_ENCRYPTION_KEY;
      else process.env.RECAPTCHA_ENCRYPTION_KEY = priorEncryptionKey;
    }
  } finally {
    await db.$disconnect();
  }
});
