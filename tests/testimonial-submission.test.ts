import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, stat } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import test from "node:test";
import sharp from "sharp";
import { publicTestimonialBody } from "../lib/admin/client-policies.js";
import { enforceAdminImageUploadLimit, enforceRateLimit, clientIp } from "../lib/rateLimit.js";
import { HttpError, json, requireSameOrigin, route } from "../lib/api.js";
import { ingestTestimonialImage, isStoredTestimonialImage } from "../lib/admin/upload.js";
import { clientSubmittedTestimonialData } from "../lib/public-testimonial-data.js";
import { verifyRecaptchaToken } from "../lib/testimonial-captcha.js";
import { enforceTestimonialHoneypot } from "../lib/testimonial-submission-policy.js";
import { notifySavedTestimonial } from "../lib/testimonial-notifications.js";
import { getApplicationBaseUrl, getPublicSiteUrl, renderGlobalTechEmail } from "../lib/globaltech-email.js";
import { normalizeNewsletterFilters, newsletterOrderBy, newsletterPageWindow, newsletterStatus, newsletterWhere } from "../lib/admin/newsletter-query.js";
import { newsletterCsv } from "../lib/admin/newsletter-csv.js";
import { consumeNewsletterUnsubscribe } from "../lib/newsletter-unsubscribe.js";
import { adminImageUploadPermission } from "../lib/admin/upload-access.js";
import { decryptRecaptchaWithFallback, encryptRecaptchaWithKey, legacyRecaptchaKey, recaptchaKeyFromSecret } from "../lib/recaptcha-crypto.js";
import { BLOG_LISTING_PATH, blogArticlePath } from "../lib/blog-routes.js";

const validInput = {
  clientName: "  Asha Karki  ",
  email: " ASHA@example.com ",
  company: " Example Co ",
  position: " Designer ",
  quote: "  The team helped us improve our workflow.  ",
  avatarUrl: "",
  companyLogo: "",
  originTag: "homepage",
  website: "",
  captchaToken: "",
  consent: true,
};

function hasStatus(error: unknown, status: number): error is HttpError {
  return error instanceof HttpError && error.status === status;
}

test("validates and trims testimonial fields while allowing an optional email", () => {
  const parsed = publicTestimonialBody.parse({ ...validInput, email: "" });
  assert.equal(parsed.clientName, "Asha Karki");
  assert.equal(parsed.company, "Example Co");
  assert.equal(parsed.quote, "The team helped us improve our workflow.");
  assert.equal(parsed.email, "");
  assert.equal(publicTestimonialBody.parse(validInput).email, "asha@example.com");
  assert.equal(publicTestimonialBody.safeParse({ ...validInput, email: "not-an-email" }).success, false);
});

test("requires consent and validates origin tags and upload storage paths", async () => {
  assert.equal(publicTestimonialBody.safeParse({ ...validInput, consent: false }).success, false);
  assert.equal(publicTestimonialBody.safeParse({ ...validInput, consent: undefined }).success, false);
  assert.equal(publicTestimonialBody.safeParse({ ...validInput, originTag: "bad origin" }).success, false);
  assert.equal(publicTestimonialBody.safeParse({ ...validInput, originTag: "a".repeat(192) }).success, false);
  assert.equal(publicTestimonialBody.safeParse({ ...validInput, avatarUrl: "https://example.com/photo.webp" }).success, false);
  assert.equal(publicTestimonialBody.safeParse({ ...validInput, companyLogo: "/media/other-file.png" }).success, false);
  assert.equal(await isStoredTestimonialImage("https://example.com/photo.webp"), false);
});

test("saves public submissions pending and inactive even if clients send moderation fields", () => {
  const input = publicTestimonialBody.parse({ ...validInput, status: "APPROVED", active: true, featured: true, source: "LEGACY" });
  const row = clientSubmittedTestimonialData(input, new Date("2026-01-01T00:00:00Z"));
  assert.equal(row.source, "CLIENT_SUBMITTED");
  assert.equal(row.status, "PENDING");
  assert.equal(row.active, false);
  assert.equal(row.featured, false);
  assert.equal(row.consentAt.toISOString(), "2026-01-01T00:00:00.000Z");
  assert.equal(row.email, "asha@example.com");
});

test("rejects a filled honeypot with a 400 HttpError", () => {
  assert.throws(() => enforceTestimonialHoneypot("bot-filled", true), (error) => hasStatus(error, 400));
  assert.doesNotThrow(() => enforceTestimonialHoneypot("", true));
  assert.doesNotThrow(() => enforceTestimonialHoneypot("ignored", false));
});

test("reCAPTCHA failure is 422 and provider failure or timeout is 503", async () => {
  const setting = { recaptchaVersion: "v2", recaptchaMinScore: 0.5 };
  await assert.rejects(verifyRecaptchaToken("", "secret", setting), (error) => hasStatus(error, 422));
  const originalTimeout = AbortSignal.timeout;
  AbortSignal.timeout = (milliseconds) => {
    assert.equal(milliseconds, 5000);
    return new AbortController().signal;
  };
  try {
    await assert.rejects(verifyRecaptchaToken("token", "secret", setting, async (_url, options) => {
      assert.ok(options?.signal);
      return new Response(JSON.stringify({ success: false }), { status: 200 });
    }), (error) => hasStatus(error, 422));
  } finally {
    AbortSignal.timeout = originalTimeout;
  }
  await assert.rejects(verifyRecaptchaToken("token", "secret", setting, async () => { throw new Error("timeout"); }), (error) => hasStatus(error, 503));
  await assert.rejects(verifyRecaptchaToken("token", "secret", setting, async () => new Response(null, { status: 500 })), (error) => hasStatus(error, 503));
});

test("uses only an explicitly configured provider IP header, otherwise a direct IP", () => {
  const priorHeader = process.env.TRUSTED_CLIENT_IP_HEADER;
  try {
    delete process.env.TRUSTED_CLIENT_IP_HEADER;
    const request = new Request("http://localhost:3000", { headers: { "x-forwarded-for": "198.51.100.4", "x-real-ip": "198.51.100.5" } });
    assert.equal(clientIp(request), "unknown");
    Object.defineProperty(request, "ip", { value: "192.0.2.7" });
    assert.equal(clientIp(request), "192.0.2.7");
    process.env.TRUSTED_CLIENT_IP_HEADER = "x-provider-client-ip";
    const proxied = new Request("http://localhost:3000", { headers: { "x-provider-client-ip": "203.0.113.8", "x-forwarded-for": "198.51.100.4" } });
    assert.equal(clientIp(proxied), "203.0.113.8");
  } finally {
    if (priorHeader === undefined) delete process.env.TRUSTED_CLIENT_IP_HEADER;
    else process.env.TRUSTED_CLIENT_IP_HEADER = priorHeader;
  }
});

test("rate limiter returns 429 after its configured count", async () => {
  const records = new Map<string, { count: number; expiresAt: Date }>();
  const rateLimit = {
    async deleteMany({ where }: { where: { expiresAt: { lte: Date } } }) {
      let count = 0;
      for (const [key, record] of records) {
        if (record.expiresAt <= where.expiresAt.lte) {
          records.delete(key);
          count += 1;
        }
      }
      return { count };
    },
    async upsert({ where, create }: { where: { key: string }; create: { key: string; count: number; expiresAt: Date } }) {
      if (!records.has(where.key)) records.set(where.key, { count: create.count, expiresAt: create.expiresAt });
      return { expiresAt: records.get(where.key)!.expiresAt };
    },
    async updateMany({ where, data }: { where: { key: string; expiresAt: Date; count?: { lt: number } }; data: { count: number | { increment: number }; expiresAt?: Date } }) {
      const record = records.get(where.key);
      if (!record || record.expiresAt.getTime() !== where.expiresAt.getTime()) return { count: 0 };
      if (typeof data.count === "number") {
        record.count = data.count;
        record.expiresAt = data.expiresAt!;
        return { count: 1 };
      }
      if (record.count >= where.count!.lt) return { count: 0 };
      record.count += data.count.increment;
      return { count: 1 };
    },
  };
  await enforceRateLimit("newsletter-test-key", 1, 60_000, rateLimit);
  await assert.rejects(enforceRateLimit("newsletter-test-key", 1, 60_000, rateLimit), (error) => hasStatus(error, 429));
  records.set("expired-key", { count: 1, expiresAt: new Date(Date.now() - 1000) });
  await enforceRateLimit("expired-key", 1, 60_000, rateLimit);
  assert.equal(records.get("expired-key")?.count, 1);
  assert.ok(records.get("expired-key")!.expiresAt.getTime() > Date.now());
  for (let i = 0; i < 30; i++) await enforceAdminImageUploadLimit(11, rateLimit);
  await assert.rejects(enforceAdminImageUploadLimit(11, rateLimit), (error) => hasStatus(error, 429));
  await enforceAdminImageUploadLimit(12, rateLimit);
});

test("admin image uploads require the permission for the requested module and operation", () => {
  assert.equal(adminImageUploadPermission("products", "create"), "products.create");
  assert.equal(adminImageUploadPermission("services", "edit"), "services.edit");
  assert.equal(adminImageUploadPermission("clients", "create"), "clients.create");
  assert.equal(adminImageUploadPermission("clients", "edit"), "clients.edit");
  assert.equal(adminImageUploadPermission("pages", "create"), "pages.create");
  assert.equal(adminImageUploadPermission("pages", "edit"), "pages.edit");
  assert.equal(adminImageUploadPermission("blog", "create"), "blog.create");
  assert.equal(adminImageUploadPermission("blog", "edit"), "blog.edit");
  assert.equal(adminImageUploadPermission("staff", "create"), "staff.create");
  assert.equal(adminImageUploadPermission("profile", null), null);
  assert.throws(() => adminImageUploadPermission("products", null), (error) => hasStatus(error, 422));
  assert.throws(() => adminImageUploadPermission("products", "delete"), (error) => hasStatus(error, 422));
  assert.throws(() => adminImageUploadPermission("profile", "edit"), (error) => hasStatus(error, 422));
  assert.throws(() => adminImageUploadPermission("reviews", "create"), (error) => hasStatus(error, 422));
});

test("blog links use the existing plural public routes", () => {
  assert.equal(BLOG_LISTING_PATH, "/blogs");
  assert.equal(blogArticlePath("safe-slug"), "/blogs/safe-slug");
});

test("reCAPTCHA ciphertext supports the dedicated key and legacy database URL key", () => {
  const databaseUrl = "postgresql://test-user:test-password@localhost:5432/globaltech_test?schema=public";
  const encryptionSecret = "phase-one-test-key-0123456789-not-a-production-secret";
  const secret = "recaptcha-test-secret";
  const newCiphertext = encryptRecaptchaWithKey(secret, recaptchaKeyFromSecret(encryptionSecret));
  const legacyCiphertext = encryptRecaptchaWithKey(secret, legacyRecaptchaKey(databaseUrl));
  assert.equal(decryptRecaptchaWithFallback(newCiphertext!, { encryptionSecret, databaseUrl }), secret);
  assert.equal(decryptRecaptchaWithFallback(legacyCiphertext!, { encryptionSecret, databaseUrl }), secret);
  assert.throws(() => decryptRecaptchaWithFallback(legacyCiphertext!, { encryptionSecret, databaseUrl: `${databaseUrl}/changed` }));
  assert.throws(() => recaptchaKeyFromSecret("too-short"));
});

test("accepts a decoded image upload and rejects invalid content and oversized files", async () => {
  const image = await sharp({ create: { width: 2, height: 2, channels: 4, background: { r: 20, g: 90, b: 160, alpha: 1 } } }).png().toBuffer();
  const request = new Request("http://localhost:3000/api/v1/testimonials/avatar?field=avatar", { method: "POST", headers: { "content-type": "image/png" }, body: image });
  const uploadRoot = await mkdtemp(path.join(tmpdir(), "globaltech-testimonial-upload-"));
  const uploadDirectory = path.join(uploadRoot, "public", "uploads");
  const previousDirectory = process.cwd();
  await mkdir(uploadDirectory, { recursive: true });
  try {
    process.chdir(uploadRoot);
    const result = await ingestTestimonialImage(request, "avatar");
    assert.match(result.url, /^\/media\/[0-9a-f-]{36}\.webp$/i);
    assert.equal(await isStoredTestimonialImage(result.url), true);
    const outputPath = path.join(uploadDirectory, path.basename(result.url));
    assert.equal((await stat(outputPath)).isFile(), true);

    const wrongMime = new Request("http://localhost:3000", { method: "POST", headers: { "content-type": "image/jpeg" }, body: image });
    await assert.rejects(ingestTestimonialImage(wrongMime, "avatar"), (error) => hasStatus(error, 422));
    const tooLarge = new Request("http://localhost:3000", { method: "POST", headers: { "content-type": "image/png" }, body: Buffer.alloc(2 * 1024 * 1024 + 1) });
    await assert.rejects(ingestTestimonialImage(tooLarge, "avatar"), (error) => hasStatus(error, 413));
  } finally {
    process.chdir(previousDirectory);
    await rm(uploadRoot, { recursive: true, force: true });
  }
});

test("email failures are logged after persistence and do not throw back to the submitter", async () => {
  const logs: unknown[][] = [];
  await assert.doesNotReject(notifySavedTestimonial({
    id: 789,
    clientName: "Asha Karki",
    company: "Example Co",
    quote: "The team helped us improve our workflow.",
    email: "asha@example.com",
    emailNotificationsEnabled: true,
    adminRecipient: "admin@example.com",
  }, {
    sendAdmin: async () => { throw new Error("SMTP unavailable"); },
    sendCustomer: async () => { throw new Error("SMTP unavailable"); },
    logger: { warn: (...args) => logs.push(args), error: (...args) => logs.push(args) },
  }));
  assert.equal(logs.length, 2);
  assert.equal(logs.some((entry) => JSON.stringify(entry).includes("asha@example.com")), false);
});

test("emails use a text brand header without a logo URL and guard environment URLs", () => {
  const priorSite = process.env.NEXT_PUBLIC_SITE_URL;
  const priorLogo = process.env.EMAIL_LOGO_URL;
  const priorNodeEnv = process.env.NODE_ENV;
  try {
    Object.defineProperty(process.env, "NODE_ENV", { configurable: true, enumerable: true, writable: true, value: "development" });
    process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
    delete process.env.EMAIL_LOGO_URL;
    assert.equal(getApplicationBaseUrl(), "http://localhost:3000");
    assert.equal(getPublicSiteUrl(), null);
    const email = renderGlobalTechEmail({ heading: "Thanks", greetingName: "Asha", paragraphs: ["Your feedback was received."] });
    assert.match(email.html, /Global Tech Solution Pvt\. Ltd\./);
    assert.doesNotMatch(email.html, /<img\b|localhost/);
    assert.match(email.text, /Team GlobalTech/);

    Object.defineProperty(process.env, "NODE_ENV", { configurable: true, enumerable: true, writable: true, value: "production" });
    assert.equal(getApplicationBaseUrl(), null);
    process.env.NEXT_PUBLIC_SITE_URL = "https://globaltechnepal.vercel.app/";
    assert.equal(getApplicationBaseUrl(), "https://globaltechnepal.vercel.app");
    assert.equal(getPublicSiteUrl(), "https://globaltechnepal.vercel.app");
    const productionEmail = renderGlobalTechEmail({
      heading: "Confirm subscription",
      action: { label: "Confirm", url: "/newsletter/confirm?token=ab_cd-123" },
      unsubscribeUrl: "https://globaltechnepal.vercel.app/newsletter/unsubscribe?token=xy_z-987",
    });
    assert.match(productionEmail.html, /href="https:\/\/globaltechnepal\.vercel\.app\/newsletter\/confirm\?token=ab_cd-123"/);
    assert.match(productionEmail.html, /href="https:\/\/globaltechnepal\.vercel\.app\/newsletter\/unsubscribe\?token=xy_z-987"/);
    assert.doesNotMatch(productionEmail.html, /localhost|href="https:\/\/globaltech\.com\.np/);
  } finally {
    if (priorSite === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = priorSite;
    if (priorLogo === undefined) delete process.env.EMAIL_LOGO_URL;
    else process.env.EMAIL_LOGO_URL = priorLogo;
    if (priorNodeEnv === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
    else Object.defineProperty(process.env, "NODE_ENV", { configurable: true, enumerable: true, writable: true, value: priorNodeEnv });
  }
});

test("newsletter unsubscribe tokens are consumed once", async () => {
  const record = { unsubscribeTokenHash: "current-hash", unsubscribedAt: null, confirmationTokenHash: "confirmation-hash", confirmationExpiresAt: new Date("2026-01-02T00:00:00Z") };
  const subscribers = {
    async updateMany({ where, data }: { where: { unsubscribeTokenHash: string; unsubscribedAt: null }; data: typeof record }) {
      if (record.unsubscribeTokenHash !== where.unsubscribeTokenHash || record.unsubscribedAt !== where.unsubscribedAt) return { count: 0 };
      Object.assign(record, data);
      return { count: 1 };
    },
  };
  const unsubscribedAt = new Date("2026-01-01T00:00:00Z");
  await consumeNewsletterUnsubscribe("current-hash", "replacement-hash", subscribers, unsubscribedAt);
  assert.equal(record.unsubscribeTokenHash, "replacement-hash");
  assert.equal(record.unsubscribedAt, unsubscribedAt);
  assert.equal(record.confirmationTokenHash, null);
  assert.equal(record.confirmationExpiresAt, null);
  await assert.rejects(consumeNewsletterUnsubscribe("current-hash", "another-hash", subscribers), (error) => hasStatus(error, 400));
});

test("newsletter filters, status, ordering and pagination map to safe database queries", () => {
  const subscribers = [
    { id: 1, email: "zoe@example.com", createdAt: new Date("2026-01-01"), confirmedAt: new Date("2026-01-02"), unsubscribedAt: null },
    { id: 2, email: "amy@example.com", createdAt: new Date("2026-01-03"), confirmedAt: new Date("2026-01-04"), unsubscribedAt: null },
    { id: 3, email: "pending@example.com", createdAt: new Date("2026-01-05"), confirmedAt: null, unsubscribedAt: null },
    { id: 4, email: "left@example.com", createdAt: new Date("2026-01-06"), confirmedAt: new Date("2026-01-07"), unsubscribedAt: new Date("2026-01-08") },
  ];
  const filters = normalizeNewsletterFilters({ q: "@example.com", status: "confirmed", sort: "email", page: "2" });
  const where = newsletterWhere(filters);
  const emailFilter = process.env.DATABASE_URL?.startsWith("mysql:")
    ? { contains: "@example.com" }
    : { contains: "@example.com", mode: "insensitive" };
  assert.deepEqual(where, { confirmedAt: { not: null }, unsubscribedAt: null, email: emailFilter });
  const filtered = subscribers.filter((row) => row.email.toLowerCase().includes(filters.q.toLowerCase()) && row.confirmedAt !== null && row.unsubscribedAt === null);
  filtered.sort((a, b) => a.email.localeCompare(b.email));
  const pagination = newsletterPageWindow(filtered.length, filters.page, 1);
  assert.deepEqual(newsletterOrderBy(filters.sort), [{ email: "asc" }, { id: "asc" }]);
  assert.equal(filtered.length, 2);
  assert.equal(pagination.page, 2);
  assert.equal(filtered.slice(pagination.skip, pagination.skip + pagination.take)[0].email, "zoe@example.com");
  assert.equal(newsletterStatus(subscribers[0]), "confirmed");
  assert.equal(newsletterStatus(subscribers[2]), "pending");
  assert.equal(newsletterStatus(subscribers[3]), "unsubscribed");
  assert.deepEqual(newsletterWhere({ status: "pending" }), { confirmedAt: null, unsubscribedAt: null });
  assert.equal(newsletterPageWindow(0, 100, 25).page, 1);
  assert.equal(normalizeNewsletterFilters({ status: "bad", sort: "bad", page: "-1" }).status, "all");
});

test("newsletter CSV escapes values and neutralizes spreadsheet formulas", () => {
  const csv = newsletterCsv([{ id: 5, email: "=CMD()@example.com", status: "pending", createdAt: new Date("2026-01-01"), confirmedAt: null, unsubscribedAt: null }]);
  assert.match(csv, /^\uFEFF"ID","Email","Status"/);
  assert.match(csv, /"'=CMD\(\)@example\.com"/);
  assert.doesNotMatch(csv, /confirmationTokenHash|unsubscribeTokenHash/);
});

test("HttpError keeps its status and unexpected errors are returned as generic 500 JSON", async () => {
  const rejected = route(async () => { throw new HttpError(422, "Invalid input."); });
  const response = await rejected(new Request("http://localhost:3000"));
  assert.equal(response.status, 422);
  assert.equal((await response.json()).message, "Invalid input.");

  const originalError = console.error;
  const logged: unknown[][] = [];
  console.error = (...args: unknown[]) => { logged.push(args); };
  try {
    const failed = route(async () => { throw new Error("private detail with a secret value"); });
    const serverError = await failed(new Request("http://localhost:3000"));
    assert.equal(serverError.status, 500);
    assert.equal((await serverError.json()).message, "The request could not be completed.");
    assert.equal(JSON.stringify(logged).includes("private detail with a secret value"), false);
  } finally {
    console.error = originalError;
  }
});

test("JSON request parsing rejects oversized bodies and returns valid JSON", async () => {
  const valid = await json(new Request("http://localhost:3000/api", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ok: true }),
  }));
  assert.deepEqual(valid, { ok: true });

  const largeBody = `{"value":"${"x".repeat(1024 * 1024)}"}`;
  await assert.rejects(
    json(new Request("http://localhost:3000/api", { method: "POST", body: largeBody })),
    (error) => hasStatus(error, 413),
  );
  await assert.rejects(
    json(new Request("http://localhost:3000/api", { method: "POST", body: "{" })),
    (error) => hasStatus(error, 400),
  );
});

test("same-origin guard rejects missing and cross-origin mutation requests", () => {
  assert.doesNotThrow(() => requireSameOrigin(new Request("https://site.example/api", {
    method: "POST",
    headers: { origin: "https://site.example" },
  })));
  assert.throws(() => requireSameOrigin(new Request("https://site.example/api", { method: "POST" })), (error) => hasStatus(error, 403));
  assert.throws(() => requireSameOrigin(new Request("https://site.example/api", {
    method: "POST",
    headers: { origin: "https://attacker.example" },
  })), (error) => hasStatus(error, 403));
});

test("production security headers include CSP and enable HSTS only in production", async () => {
  const { default: nextConfig } = await import("../next.config");
  const environment = process.env as Record<string, string | undefined>;
  const previousNodeEnv = environment.NODE_ENV;
  try {
    environment.NODE_ENV = "production";
    const rules = await nextConfig.headers?.();
    const headers = rules?.find((rule) => rule.source === "/:path*")?.headers ?? [];
    const values = new Map(headers.map((header) => [header.key.toLowerCase(), header.value]));
    const csp = values.get("content-security-policy") ?? "";
    assert.equal(values.get("strict-transport-security"), "max-age=31536000");
    assert.equal(values.get("x-content-type-options"), "nosniff");
    assert.equal(values.get("x-frame-options"), "DENY");
    assert.match(csp, /object-src 'none'/);
    assert.match(csp, /frame-ancestors 'none'/);
    assert.match(csp, /www\.google\.com\/recaptcha/);
    assert.match(csp, /www\.google\.com\/maps/);
  } finally {
    if (previousNodeEnv === undefined) delete environment.NODE_ENV;
    else environment.NODE_ENV = previousNodeEnv;
  }
});
