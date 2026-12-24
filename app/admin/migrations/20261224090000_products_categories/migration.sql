DO $$ BEGIN
  CREATE TYPE "ProductImageRole" AS ENUM ('HERO', 'CARD');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "Category" (
  "id" SERIAL NOT NULL,
  "name" VARCHAR(191) NOT NULL,
  "slug" VARCHAR(191) NOT NULL,
  "code" VARCHAR(32),
  "description" TEXT,
  "image" VARCHAR(512),
  "banner" VARCHAR(512),
  "parentId" INTEGER,
  "visible" BOOLEAN NOT NULL DEFAULT TRUE,
  "position" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Category_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Category_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "Category_slug_key" ON "Category"("slug");
CREATE INDEX IF NOT EXISTS "Category_parentId_position_id_idx" ON "Category"("parentId", "position", "id");
CREATE INDEX IF NOT EXISTS "Category_position_id_idx" ON "Category"("position", "id");

CREATE TABLE IF NOT EXISTS "Product" (
  "id" SERIAL NOT NULL,
  "name" VARCHAR(191) NOT NULL,
  "slug" VARCHAR(191) NOT NULL,
  "categoryId" INTEGER NOT NULL,
  "tagline" VARCHAR(255) NOT NULL,
  "shortDescription" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "heroTitle" VARCHAR(255) NOT NULL,
  "heroDescription" TEXT NOT NULL,
  "features" JSONB NOT NULL DEFAULT '[]'::JSONB,
  "benefits" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "useCases" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "idealFor" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "highlights" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "integrations" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "keywords" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "featured" BOOLEAN NOT NULL DEFAULT FALSE,
  "seoTitle" VARCHAR(255) NOT NULL,
  "seoDescription" TEXT NOT NULL,
  "published" BOOLEAN NOT NULL DEFAULT FALSE,
  "publishedAt" TIMESTAMP(3),
  "position" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Product_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "Product_slug_key" ON "Product"("slug");
CREATE INDEX IF NOT EXISTS "Product_published_featured_position_id_idx" ON "Product"("published", "featured", "position", "id");
CREATE INDEX IF NOT EXISTS "Product_categoryId_position_id_idx" ON "Product"("categoryId", "position", "id");

CREATE TABLE IF NOT EXISTS "ProductImage" (
  "id" SERIAL NOT NULL,
  "productId" INTEGER NOT NULL,
  "role" "ProductImageRole" NOT NULL,
  "src" VARCHAR(512) NOT NULL,
  "alt" VARCHAR(255) NOT NULL,
  "width" INTEGER NOT NULL,
  "height" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "ProductImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "ProductImage_productId_role_key" ON "ProductImage"("productId", "role");
CREATE INDEX IF NOT EXISTS "ProductImage_productId_role_idx" ON "ProductImage"("productId", "role");

CREATE TABLE IF NOT EXISTS "ProductRelation" (
  "productId" INTEGER NOT NULL,
  "relatedProductId" INTEGER NOT NULL,
  "position" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "ProductRelation_pkey" PRIMARY KEY ("productId", "relatedProductId"),
  CONSTRAINT "ProductRelation_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ProductRelation_relatedProductId_fkey" FOREIGN KEY ("relatedProductId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "ProductRelation_no_self_link" CHECK ("productId" <> "relatedProductId")
);

CREATE INDEX IF NOT EXISTS "ProductRelation_relatedProductId_position_idx" ON "ProductRelation"("relatedProductId", "position");
