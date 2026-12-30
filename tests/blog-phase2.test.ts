import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, rm, stat } from "node:fs/promises";
import path from "node:path";
import { tmpdir } from "node:os";
import test from "node:test";
import sharp from "sharp";
import type { PrismaClient } from "../generated/prisma/client";
import { cleanRichText } from "../lib/rich-text.js";

const mysqlTestDatabaseUrl = process.env.PHASE4_MYSQL_TEST_DATABASE_URL;
const testDatabaseUrl = mysqlTestDatabaseUrl || process.env.PHASE4_TEST_DATABASE_URL || process.env.PHASE1_TEST_DATABASE_URL;
if (testDatabaseUrl) {
  const target = new URL(testDatabaseUrl);
  const expectedDatabase = mysqlTestDatabaseUrl ? "globaltech_mysql_test" : process.env.PHASE4_TEST_DATABASE_URL ? "globaltech_phase4_test" : "globaltech_phase1_test";
  if (target.pathname.slice(1) !== expectedDatabase || !["127.0.0.1", "localhost", "::1"].includes(target.hostname)) {
    throw new Error(`Test database URL must point to localhost and database ${expectedDatabase}.`);
  }
}

test("sanitizer retains the blog editor's formatting, links and uploaded images", () => {
  const html = cleanRichText(
    '<p style="text-align: center; margin-left: 25px; background-image: url(javascript:alert(1))"><b>Bold</b> <i>italic</i> <u>underlined</u> <s>removed</s></p><p><a href="https://example.test/story" target="_blank">A link</a></p><ol><li>First</li><li>Second</li></ol><table><tbody><tr><td style="text-align: center">Cell</td></tr></tbody></table><p><img src="/media/01234567-89ab-cdef-0123-456789abcdef.webp" alt="Team at work" style="width: 50%; float: left" /></p><script>alert(1)</script><p onclick="alert(2)">Safe text</p><a href="javascript:alert(3)">unsafe link</a><img src="https://evil.test/x.png" alt="remote image" />',
    { allowImages: true },
  );
  assert.match(html, /<b>Bold<\/b>/);
  assert.match(html, /<i>italic<\/i>/);
  assert.match(html, /<u>underlined<\/u>/);
  assert.match(html, /style="text-align:center;margin-left:25px"/);
  assert.match(html, /<ol>[\s\S]*<li>First<\/li>/);
  assert.match(html, /<table>[\s\S]*<td style="text-align:center">Cell<\/td>/);
  assert.match(html, /href="https:\/\/example\.test\/story" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /src="\/media\/01234567-89ab-cdef-0123-456789abcdef\.webp" alt="Team at work" style="width:50%;float:left"/);
  assert.doesNotMatch(html, /script|onclick|javascript:|evil\.test/i);
  assert.equal(cleanRichText('<p><img src="/media/01234567-89ab-cdef-0123-456789abcdef.webp" /></p>').includes("<img"), false);
});

test("blog APIs import drafts, store safe editor HTML, enforce permissions and reveal schedules by request time", { skip: !testDatabaseUrl }, async () => {
  process.env.DATABASE_URL = testDatabaseUrl!;
  const [{ prisma }, { getDemoBlogPostsForImport }, { importDemoBlogPosts }, blogRoutes, blogDetailRoutes, categoryRoutes, categoryDetailRoutes, tagRoutes, tagDetailRoutes, imageRoutes, publicBlogRoutes, blogQueries] = await Promise.all([
    import("../lib/prisma.js"),
    import("../data/blog-posts"),
    import("../lib/blog-import.js"),
    import("../app/api/v1/admin/blog/route.js"),
    import("../app/api/v1/admin/blog/[id]/route.js"),
    import("../app/api/v1/admin/blog/categories/route.js"),
    import("../app/api/v1/admin/blog/categories/[id]/route.js"),
    import("../app/api/v1/admin/blog/tags/route.js"),
    import("../app/api/v1/admin/blog/tags/[id]/route.js"),
    import("../app/api/v1/admin/images/[module]/route.js"),
    import("../app/api/v1/blog/route.js"),
    import("../lib/blog-posts.js"),
  ]);
  const db = prisma as unknown as PrismaClient;
  const email = `${randomUUID()}@example.test`;
  const number = `98${String(Math.floor(Math.random() * 100_000_000)).padStart(8, "0")}`;
  const phone = `+977${number}`;
  const admin = await db.user.create({
    data: {
      firstName: "Blog",
      lastName: "Tester",
      email,
      phone,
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
    data: {
      hash: createHash("sha256").update(token).digest("hex"),
      userId: admin.id,
      family: randomUUID().replace(/-/g, ""),
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });
  const request = (pathName: string, method: string, body?: unknown, authToken = token) =>
    new Request(`http://localhost/api/v1/${pathName}`, {
      method,
      headers: {
        origin: "http://localhost",
        cookie: `globaltech_admin_session=${authToken}`,
        ...(body === undefined ? {} : { "content-type": "application/json" }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  const context = (id: number) => ({ params: Promise.resolve({ id: String(id) }) });

  const demos = getDemoBlogPostsForImport();
  assert.equal(demos.length, 8);
  const imported = await db.$transaction((tx) => importDemoBlogPosts(tx, demos));
  assert.equal(imported.created + imported.skipped, 8);
  const importedAgain = await db.$transaction((tx) => importDemoBlogPosts(tx, demos));
  assert.equal(importedAgain.created, 0);
  assert.equal(importedAgain.skipped, 8);
  const importedRows = await db.blogPost.findMany({ where: { slug: { in: demos.map((post) => post.slug) } } });
  assert.equal(importedRows.length, 8);
  assert.ok(importedRows.every((post) => post.published === false));
  assert.ok(importedRows.every((post) => post.content.length <= 16_000));

  const categoryResponse = await categoryRoutes.POST(request("admin/blog/categories", "POST", {
    name: "Phase 2 Test", slug: `phase-2-test-${randomUUID().slice(0, 8)}`, description: "Temporary test category",
  }));
  assert.equal(categoryResponse.status, 200);
  const category = await categoryResponse.json();
  const tagResponse = await tagRoutes.POST(request("admin/blog/tags", "POST", {
    name: "Phase 2 Test Tag", slug: `phase-2-test-tag-${randomUUID().slice(0, 8)}`,
  }));
  assert.equal(tagResponse.status, 200);
  const tag = await tagResponse.json();
  const savedTag = await tagDetailRoutes.PUT(request(`admin/blog/tags/${tag.id}`, "PUT", {
    name: "Phase 2 Updated Tag", slug: `phase-2-updated-tag-${randomUUID().slice(0, 8)}`,
  }), context(tag.id));
  assert.equal(savedTag.status, 200);
  const imageRoot = await mkdtemp(path.join(tmpdir(), "globaltech-blog-upload-"));
  const previousCwd = process.cwd();
  let uploadedUrl = "";
  try {
    process.chdir(imageRoot);
    const imageBytes = await sharp({ create: { width: 32, height: 24, channels: 3, background: "#1685e8" } }).png().toBuffer();
    const uploaded = await imageRoutes.POST(
      new Request("http://localhost/api/v1/admin/images/blog?mode=create", {
        method: "POST",
        headers: { origin: "http://localhost", cookie: `globaltech_admin_session=${token}`, "content-type": "image/png" },
        body: imageBytes,
      }),
      { params: Promise.resolve({ module: "blog" }) },
    );
    assert.equal(uploaded.status, 200);
    uploadedUrl = (await uploaded.json()).url;
    assert.match(uploadedUrl, /^\/media\/[0-9a-f-]{36}\.webp$/i);
    await stat(path.join(imageRoot, "public", "uploads", uploadedUrl.split("/").at(-1)!));

    const slug = `phase-2-editor-${randomUUID().slice(0, 8)}`;
    const editorHtml = `<p style="text-align: center; margin-left: 25px"><b>Bold</b>, <i>italic</i>, <u>underlined</u>.</p><p><a href="https://example.test/guide" target="_blank">Helpful link</a></p><ol><li>First step</li><li>Second step</li></ol><table><tbody><tr><td style="text-align: center">Editor cell</td></tr></tbody></table><p><img src="${uploadedUrl}" alt="Team at work" style="width: 50%; float: left" /></p><h2>Section heading</h2><script>alert(1)</script><p onclick="alert(2)">Saved text</p>`;
    const postInput = {
      title: "Phase 2 editor test",
      slug,
      excerpt: "Test editor content.",
      content: editorHtml,
      featuredImage: uploadedUrl,
      featuredImageAlt: "Team working together",
      featured: false,
      published: false,
      publishedAt: null,
      categoryId: category.id,
      tags: ["Temporary test"],
      metaTitle: null,
      metaDescription: null,
      metaKeywords: null,
      ogImage: uploadedUrl,
    };
    const createdResponse = await blogRoutes.POST(request("admin/blog", "POST", postInput));
    assert.equal(createdResponse.status, 200);
    const created = await createdResponse.json();
    const saved = await db.blogPost.findUniqueOrThrow({ where: { id: created.id } });
    assert.match(saved.content, /<b>Bold<\/b>/);
    assert.match(saved.content, /<i>italic<\/i>/);
    assert.match(saved.content, /<u>underlined<\/u>/);
    assert.match(saved.content, /style="text-align:center;margin-left:25px"/);
    assert.match(saved.content, /<a href="https:\/\/example\.test\/guide" target="_blank" rel="noopener noreferrer">/);
    assert.match(saved.content, /<ol>[\s\S]*<li>First step<\/li>/);
    assert.match(saved.content, /<table>[\s\S]*<td style="text-align:center">Editor cell<\/td>/);
    assert.match(saved.content, new RegExp(`<img src="${uploadedUrl}" alt="Team at work" style="width:50%;float:left"`));
    assert.doesNotMatch(saved.content, /script|onclick/i);
    assert.equal(await blogQueries.getPublicBlogPostBySlug(slug), null);

    const deniedRole = await db.adminRole.create({ data: { name: `Blog denied ${randomUUID().slice(0, 8)}` } });
    const deniedNumber = `97${String(Math.floor(Math.random() * 100_000_000)).padStart(8, "0")}`;
    const deniedUser = await db.user.create({
      data: {
        firstName: "Denied", lastName: "Tester", email: `${randomUUID()}@example.test`,
        phone: `+977${deniedNumber}`, countryCode: "+977", number: deniedNumber,
        passwordHash: "not-used-in-api-tests", role: "ADMIN", isVerified: true,
        staffActive: true, adminRoleId: deniedRole.id,
      },
    });
    const deniedToken = randomBytes(32).toString("base64url");
    await db.refreshToken.create({
      data: {
        hash: createHash("sha256").update(deniedToken).digest("hex"), userId: deniedUser.id,
        family: randomUUID().replace(/-/g, ""), expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    assert.equal((await blogRoutes.POST(request("admin/blog", "POST", postInput, deniedToken))).status, 403);

    const scheduledAt = new Date(Date.now() + 60 * 60 * 1000);
    const editResponse = await blogDetailRoutes.PUT(
      request(`admin/blog/${created.id}`, "PUT", { ...postInput, published: true, publishedAt: scheduledAt.toISOString() }),
      context(created.id),
    );
    assert.equal(editResponse.status, 200);
    assert.equal(await blogQueries.getPublicBlogPostBySlug(slug, new Date(scheduledAt.getTime() - 1)), null);
    const visibleAtPublishTime = await blogQueries.getPublicBlogPostBySlug(slug, new Date(scheduledAt.getTime() + 1));
    assert.ok(visibleAtPublishTime);
    assert.match(visibleAtPublishTime.content, /id="section-heading"/);
    const publicArchive = await publicBlogRoutes.GET(new Request("http://localhost/api/v1/blog?skip=0"));
    assert.equal(publicArchive.status, 200);
    const publicArchiveBody = await publicArchive.json();
    assert.equal(publicArchiveBody.posts.some((post: { slug: string }) => post.slug === slug), false);
    assert.equal(publicArchiveBody.posts.some((post: { slug: string }) => demos.some((demo) => demo.slug === post.slug)), false);
    assert.equal((await publicBlogRoutes.GET(new Request("http://localhost/api/v1/blog?skip=-1"))).status, 422);
    const scheduledArchive = await blogQueries.getPublicBlogPostsPage({ skip: 0, take: 24, now: new Date(scheduledAt.getTime() + 1) });
    assert.ok(scheduledArchive.posts.some((post: { slug: string }) => post.slug === slug));
    const searchablePost = await db.blogPost.create({
      data: {
        title: "Phase 3 searchable archive result",
        slug: `phase-3-search-${randomUUID().slice(0, 8)}`,
        excerpt: "Searchable archive test",
        content: "<p>Published search result</p>",
        published: true,
        publishedAt: new Date(Date.now() - 60_000),
        categoryId: category.id,
      },
    });
    const searchResult = await publicBlogRoutes.GET(new Request(`http://localhost/api/v1/blog?q=${encodeURIComponent("searchable archive")}`));
    assert.equal(searchResult.status, 200);
    assert.ok((await searchResult.json()).posts.some((post: { slug: string }) => post.slug === searchablePost.slug));
    const categoryResult = await publicBlogRoutes.GET(new Request(`http://localhost/api/v1/blog?category=${encodeURIComponent(category.name)}`));
    assert.equal(categoryResult.status, 200);
    assert.ok((await categoryResult.json()).posts.some((post: { slug: string }) => post.slug === searchablePost.slug));
    assert.ok((await blogQueries.getPublicBlogCategories()).includes(category.name));
    assert.equal((await publicBlogRoutes.GET(new Request(`http://localhost/api/v1/blog?q=${"x".repeat(101)}`))).status, 422);
    const neighborOlder = await db.blogPost.create({
      data: {
        title: "Older scheduled neighbor",
        slug: `phase-2-older-${randomUUID().slice(0, 8)}`,
        content: "<p>Older published post</p>",
        published: true,
        publishedAt: new Date(scheduledAt.getTime() - 60_000),
      },
    });
    const neighborNewer = await db.blogPost.create({
      data: {
        title: "Newer scheduled neighbor",
        slug: `phase-2-newer-${randomUUID().slice(0, 8)}`,
        content: "<p>Newer published post</p>",
        published: true,
        publishedAt: new Date(scheduledAt.getTime() + 60_000),
      },
    });
    const neighbors = await blogQueries.getPublicBlogNeighbors(visibleAtPublishTime, new Date(scheduledAt.getTime() + 120_000));
    const orderedPublishedRows = await db.blogPost.findMany({
      where: { published: true, OR: [{ publishedAt: null }, { publishedAt: { lte: new Date(scheduledAt.getTime() + 120_000) } }] },
      orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }, { id: "desc" }],
      select: { slug: true },
    });
    const currentNeighborIndex = orderedPublishedRows.findIndex((row) => row.slug === slug);
    assert.equal(neighbors.newerPost?.slug, orderedPublishedRows[currentNeighborIndex - 1]?.slug);
    assert.equal(neighbors.olderPost?.slug, orderedPublishedRows[currentNeighborIndex + 1]?.slug);
    assert.ok(orderedPublishedRows.some((row) => row.slug === neighborNewer.slug));
    assert.ok(orderedPublishedRows.some((row) => row.slug === neighborOlder.slug));

    const editRole = await db.adminRole.create({ data: { name: `Blog editor ${randomUUID().slice(0, 8)}` } });
    const editPermissionKeys = ["blog.view", "blog.edit"];
    const editPermissions = await Promise.all(editPermissionKeys.map((key) => {
      const action = key.slice("blog.".length);
      return db.adminPermission.upsert({
        where: { key },
        update: {},
        create: { key, module: "blog", action, label: `${action} blog`, position: 0 },
      });
    }));
    await db.adminRolePermission.createMany({ data: editPermissions.map((permission) => ({ roleId: editRole.id, permissionId: permission.id })) });
    const editorNumber = `96${String(Math.floor(Math.random() * 100_000_000)).padStart(8, "0")}`;
    const editor = await db.user.create({
      data: {
        firstName: "Edit", lastName: "Only", email: `${randomUUID()}@example.test`,
        phone: `+977${editorNumber}`, countryCode: "+977", number: editorNumber,
        passwordHash: "not-used-in-api-tests", role: "ADMIN", isVerified: true,
        staffActive: true, adminRoleId: editRole.id,
      },
    });
    const editorToken = randomBytes(32).toString("base64url");
    await db.refreshToken.create({
      data: {
        hash: createHash("sha256").update(editorToken).digest("hex"), userId: editor.id,
        family: randomUUID().replace(/-/g, ""), expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    const exactPublishTime = (await db.blogPost.findUniqueOrThrow({ where: { id: created.id }, select: { publishedAt: true } })).publishedAt;
    const roundedToEditorMinute = new Date(Math.floor(scheduledAt.getTime() / 60_000) * 60_000).toISOString();
    const contentOnlyUpdate = await blogDetailRoutes.PUT(
      request(`admin/blog/${created.id}`, "PUT", { ...postInput, title: "Content updated", published: true, publishedAt: roundedToEditorMinute }, editorToken),
      context(created.id),
    );
    assert.equal(contentOnlyUpdate.status, 200);
    assert.equal((await db.blogPost.findUniqueOrThrow({ where: { id: created.id } })).publishedAt?.getTime(), exactPublishTime?.getTime());
    const deniedScheduleChange = await blogDetailRoutes.PUT(
      request(`admin/blog/${created.id}`, "PUT", { ...postInput, published: true, publishedAt: new Date(scheduledAt.getTime() + 5 * 60_000).toISOString() }, editorToken),
      context(created.id),
    );
    assert.equal(deniedScheduleChange.status, 403);
    assert.equal((await blogDetailRoutes.PATCH(request(`admin/blog/${created.id}`, "PATCH", { published: false }), context(created.id))).status, 200);
    assert.equal(await blogQueries.getPublicBlogPostBySlug(slug), null);

    const badInput = await blogRoutes.POST(request("admin/blog", "POST", { ...postInput, slug: "Bad Slug" }));
    assert.equal(badInput.status, 422);
    const categoryDelete = await categoryDetailRoutes.DELETE(request(`admin/blog/categories/${category.id}`, "DELETE"), context(category.id));
    assert.equal(categoryDelete.status, 200);
    assert.equal((await tagDetailRoutes.DELETE(request(`admin/blog/tags/${tag.id}`, "DELETE"), context(tag.id))).status, 200);
  } finally {
    process.chdir(previousCwd);
    await rm(imageRoot, { recursive: true, force: true });
  }
  await db.$disconnect();
});
