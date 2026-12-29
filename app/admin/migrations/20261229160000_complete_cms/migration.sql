-- Phase 2 CMS additions. This migration is additive and does not alter existing content tables.

CREATE TYPE "ContentPageKind" AS ENUM ('CUSTOM', 'BLOG', 'CONTACT', 'FAQ');

CREATE TABLE "ContentPage" (
    "id" SERIAL NOT NULL,
    "kind" "ContentPageKind" NOT NULL DEFAULT 'CUSTOM',
    "slug" VARCHAR(120) NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "content" TEXT NOT NULL DEFAULT '',
    "published" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "showInFooter" BOOLEAN NOT NULL DEFAULT true,
    "position" INTEGER NOT NULL DEFAULT 0,
    "metaTitle" VARCHAR(70),
    "metaDescription" VARCHAR(170),
    "metaKeywords" VARCHAR(255),
    "ogImage" VARCHAR(512),
    "updatedById" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContentPage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Faq" (
    "id" SERIAL NOT NULL,
    "question" VARCHAR(300) NOT NULL,
    "answer" TEXT NOT NULL,
    "category" VARCHAR(80) NOT NULL DEFAULT 'General',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Faq_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "HomeSection" (
    "id" SERIAL NOT NULL,
    "key" VARCHAR(40) NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HomeSection_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SiteSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "email" VARCHAR(254) NOT NULL DEFAULT '',
    "phone" VARCHAR(40) NOT NULL DEFAULT '',
    "whatsapp" VARCHAR(40) NOT NULL DEFAULT '',
    "hours" VARCHAR(200) NOT NULL DEFAULT '',
    "address" VARCHAR(300) NOT NULL DEFAULT '',
    "mapUrl" VARCHAR(300) NOT NULL DEFAULT '',
    "mapEmbed" TEXT NOT NULL DEFAULT '',
    "instagram" VARCHAR(300) NOT NULL DEFAULT '',
    "facebook" VARCHAR(300) NOT NULL DEFAULT '',
    "tiktok" VARCHAR(300) NOT NULL DEFAULT '',
    "youtube" VARCHAR(300) NOT NULL DEFAULT '',
    "formEnabled" BOOLEAN NOT NULL DEFAULT true,
    "autoReply" BOOLEAN NOT NULL DEFAULT false,
    "notifyEmail" VARCHAR(254),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SmtpSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "host" VARCHAR(255) NOT NULL DEFAULT '',
    "port" INTEGER NOT NULL DEFAULT 587,
    "secure" BOOLEAN NOT NULL DEFAULT false,
    "username" VARCHAR(255) NOT NULL DEFAULT '',
    "passwordEncrypted" TEXT,
    "fromAddress" VARCHAR(320) NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SmtpSettings_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ContentPage_slug_key" ON "ContentPage"("slug");
CREATE INDEX "ContentPage_kind_published_idx" ON "ContentPage"("kind", "published");
CREATE INDEX "ContentPage_published_showInFooter_position_id_idx" ON "ContentPage"("published", "showInFooter", "position", "id");
CREATE INDEX "Faq_published_featured_position_id_idx" ON "Faq"("published", "featured", "position", "id");
CREATE INDEX "Faq_published_category_position_id_idx" ON "Faq"("published", "category", "position", "id");
CREATE UNIQUE INDEX "HomeSection_key_key" ON "HomeSection"("key");
CREATE INDEX "HomeSection_position_id_idx" ON "HomeSection"("position", "id");

ALTER TABLE "ContentPage" ADD CONSTRAINT "ContentPage_updatedById_fkey"
    FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Built-in page rows preserve the existing public routes and allow their page metadata to be managed.
INSERT INTO "ContentPage" ("kind", "slug", "title", "published", "showInFooter", "position", "updatedAt") VALUES
    ('BLOG', 'blog', 'Insights & Perspectives', true, true, 50, CURRENT_TIMESTAMP),
    ('CONTACT', 'contact', 'Let''s talk about your business', true, false, 60, CURRENT_TIMESTAMP),
    ('FAQ', 'faq', 'Frequently Asked Questions', true, true, 70, CURRENT_TIMESTAMP);

-- Keep the current public FAQ content when the site switches from its TypeScript seed to PostgreSQL.
INSERT INTO "Faq" ("question", "answer", "category", "featured", "published", "position", "updatedAt") VALUES
    ('What does GlobalTech do?', $$GlobalTech brings business software, IT support, software development, cybersecurity, cloud services and data analytics together to help organisations improve how they work.$$, 'General', true, true, 10, CURRENT_TIMESTAMP),
    ('What services does GlobalTech offer?', $$The site lists managed IT services, software development, cybersecurity, cloud integration, data analytics and custom software. It also describes business consulting and professional accounting training on demand.$$, 'Services', true, true, 20, CURRENT_TIMESTAMP),
    ('Can GlobalTech develop software around our business needs?', $$Yes. GlobalTech lists custom software and software development among its services, and describes its custom software as designed around how a company works.$$, 'Development', true, true, 30, CURRENT_TIMESTAMP),
    ('How much do GlobalTech services cost?', $$Prices are not published on the website. Use the Contact Us link to share what you need and discuss the available options with the team.$$, 'Pricing', true, true, 40, CURRENT_TIMESTAMP),
    ('Does GlobalTech provide IT support?', $$Managed IT services are one of GlobalTech's listed offerings. The service description mentions day-to-day support, and its service details list monitoring, help desk and patching.$$, 'Support', false, true, 50, CURRENT_TIMESTAMP),
    ('Where is GlobalTech based?', $$The website lists the GlobalTech office in Teku, Kathmandu. The About section includes a link to directions.$$, 'General', false, true, 60, CURRENT_TIMESTAMP),
    ('Can GlobalTech help with cloud, cybersecurity or data analytics?', $$Yes. Cloud integration, cybersecurity solutions and data analytics are all listed services. The website describes analytics work as dashboards and reports, and cloud integration as connecting tools and teams.$$, 'Services', false, true, 70, CURRENT_TIMESTAMP),
    ('What kinds of software projects are listed?', $$The website lists web and mobile products, APIs, custom software, Organization Management Software (OMS) and customised ERP among its software work.$$, 'Development', false, true, 80, CURRENT_TIMESTAMP),
    ('Which programming languages and technologies does GlobalTech use?', $$The website does not publish a programming-language or technology-stack list. Share the project requirements through Contact Us to discuss the technical options for your needs.$$, 'Development', false, true, 90, CURRENT_TIMESTAMP),
    ('How long does a software project take?', $$The website does not publish standard project timelines. Contact GlobalTech with the work you have in mind to discuss a suitable schedule.$$, 'Development', false, true, 100, CURRENT_TIMESTAMP),
    ('What should I include when asking about a project?', $$Use Contact Us to describe the service or project you have in mind and share any requirements you already know.$$, 'Pricing', false, true, 110, CURRENT_TIMESTAMP),
    ('Is software maintenance available after launch?', $$GlobalTech's software development service is described as building, shipping and maintaining web and mobile products. Contact the team to discuss the scope for a particular project.$$, 'Support', false, true, 120, CURRENT_TIMESTAMP),
    ('How do I get started with GlobalTech?', $$Use the Contact Us link to share what you are looking for, along with any project or service requirements you already know.$$, 'General', true, true, 130, CURRENT_TIMESTAMP);

-- Match the current homepage order at the seven existing managed section slots.
INSERT INTO "HomeSection" ("key", "visible", "position", "updatedAt") VALUES
    ('clients', true, 10, CURRENT_TIMESTAMP),
    ('about', true, 20, CURRENT_TIMESTAMP),
    ('products', true, 30, CURRENT_TIMESTAMP),
    ('services', true, 40, CURRENT_TIMESTAMP),
    ('blog', true, 50, CURRENT_TIMESTAMP),
    ('testimonials', true, 60, CURRENT_TIMESTAMP),
    ('faq', true, 70, CURRENT_TIMESTAMP);

-- Preserve the contact details that are currently hard-coded on the public pages.
INSERT INTO "SiteSettings" ("id", "email", "phone", "whatsapp", "hours", "address", "mapUrl", "instagram", "facebook", "tiktok", "youtube", "formEnabled", "autoReply", "notifyEmail", "updatedAt") VALUES
    (1, 'info@globaltech.com.np', '+977-1-4434011', '+9779802069643', 'Sunday to Friday, 10 AM to 6 PM', 'Teku, Kathmandu, Nepal', 'https://www.google.com/maps/dir/?api=1&destination=27.6975665%2C85.304631', 'https://www.instagram.com/globaltech.nepal/', 'https://www.facebook.com/globaltechnepal/', 'https://www.tiktok.com/@globaltechoms?_r=1', 'https://www.youtube.com/@omsaccounting', true, true, NULL, CURRENT_TIMESTAMP);

INSERT INTO "SmtpSettings" ("id", "enabled", "host", "port", "secure", "username", "passwordEncrypted", "fromAddress", "updatedAt") VALUES
    (1, false, '', 587, false, '', NULL, '', CURRENT_TIMESTAMP);
