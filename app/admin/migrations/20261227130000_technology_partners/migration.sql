CREATE TABLE "TechnologyPartner" (
  "slug" VARCHAR(80) NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "logo" VARCHAR(512) NOT NULL,
  "logoAlt" VARCHAR(255) NOT NULL,
  "position" INTEGER NOT NULL DEFAULT 0,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TechnologyPartner_pkey" PRIMARY KEY ("slug")
);

CREATE INDEX "TechnologyPartner_active_position_slug_idx"
  ON "TechnologyPartner"("active", "position", "slug");
