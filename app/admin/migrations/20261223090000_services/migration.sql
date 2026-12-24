CREATE TABLE IF NOT EXISTS "ServiceCategory" (
  "id" SERIAL NOT NULL,
  "name" VARCHAR(191) NOT NULL,
  "slug" VARCHAR(191) NOT NULL,
  "description" TEXT,
  "position" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ServiceCategory_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "ServiceCategory_slug_key" ON "ServiceCategory"("slug");
CREATE INDEX IF NOT EXISTS "ServiceCategory_position_id_idx" ON "ServiceCategory"("position", "id");

CREATE TABLE IF NOT EXISTS "Service" (
  "id" SERIAL NOT NULL,
  "title" VARCHAR(191) NOT NULL,
  "slug" VARCHAR(191) NOT NULL,
  "categoryId" INTEGER NOT NULL,
  "tagline" VARCHAR(255),
  "description" TEXT NOT NULL,
  "homeDescription" TEXT,
  "homeImageAlt" VARCHAR(255),
  "fullDescription" TEXT,
  "heroHeading" VARCHAR(191),
  "heroDescription" TEXT,
  "image" VARCHAR(512) NOT NULL,
  "imageAlt" VARCHAR(255) NOT NULL DEFAULT '',
  "href" VARCHAR(512) NOT NULL DEFAULT '/services',
  "chips" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "features" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "benefits" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "useCases" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "idealFor" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "highlights" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "seoTitle" VARCHAR(191),
  "seoDescription" VARCHAR(320),
  "published" BOOLEAN NOT NULL DEFAULT FALSE,
  "featured" BOOLEAN NOT NULL DEFAULT FALSE,
  "position" INTEGER NOT NULL DEFAULT 0,
  "homeIcon" VARCHAR(32) NOT NULL DEFAULT 'default',
  "homeCardWide" BOOLEAN NOT NULL DEFAULT FALSE,
  "navIcon" VARCHAR(32) NOT NULL DEFAULT 'service',
  "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Service_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Service_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ServiceCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "Service_slug_key" ON "Service"("slug");
CREATE INDEX IF NOT EXISTS "Service_published_featured_position_id_idx" ON "Service"("published", "featured", "position", "id");
CREATE INDEX IF NOT EXISTS "Service_categoryId_position_id_idx" ON "Service"("categoryId", "position", "id");

CREATE TABLE IF NOT EXISTS "ServiceImage" (
  "id" SERIAL NOT NULL,
  "serviceId" INTEGER NOT NULL,
  "url" VARCHAR(512) NOT NULL,
  "alt" VARCHAR(255) NOT NULL DEFAULT '',
  "position" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ServiceImage_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ServiceImage_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "ServiceImage_serviceId_position_id_idx" ON "ServiceImage"("serviceId", "position", "id");

CREATE TABLE IF NOT EXISTS "ServiceRelation" (
  "serviceId" INTEGER NOT NULL,
  "relatedServiceId" INTEGER NOT NULL,
  CONSTRAINT "ServiceRelation_pkey" PRIMARY KEY ("serviceId", "relatedServiceId"),
  CONSTRAINT "ServiceRelation_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ServiceRelation_relatedServiceId_fkey" FOREIGN KEY ("relatedServiceId") REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ServiceRelation_no_self_link" CHECK ("serviceId" <> "relatedServiceId")
);

CREATE INDEX IF NOT EXISTS "ServiceRelation_relatedServiceId_idx" ON "ServiceRelation"("relatedServiceId");
