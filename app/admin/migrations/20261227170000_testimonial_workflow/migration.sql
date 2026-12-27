DO $$ BEGIN
  CREATE TYPE "TestimonialStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "Testimonial"
  ALTER COLUMN "clientType" DROP NOT NULL,
  ALTER COLUMN "city" DROP NOT NULL,
  ALTER COLUMN "latitude" DROP NOT NULL,
  ALTER COLUMN "longitude" DROP NOT NULL,
  ADD COLUMN "avatarUrl" VARCHAR(512),
  ADD COLUMN "status" "TestimonialStatus" NOT NULL DEFAULT 'APPROVED',
  ADD COLUMN "source" VARCHAR(32) NOT NULL DEFAULT 'LEGACY',
  ADD COLUMN "originTag" VARCHAR(191),
  ADD COLUMN "reviewedAt" TIMESTAMP(3),
  ADD COLUMN "version" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX "Testimonial_status_active_featured_displayOrder_id_idx"
  ON "Testimonial"("status", "active", "featured", "displayOrder", "id");
CREATE INDEX "Testimonial_originTag_status_active_idx"
  ON "Testimonial"("originTag", "status", "active");

CREATE TABLE "TestimonialSecuritySetting" (
  "id" INTEGER NOT NULL DEFAULT 1,
  "captchaEnabled" BOOLEAN NOT NULL DEFAULT FALSE,
  "honeypotEnabled" BOOLEAN NOT NULL DEFAULT TRUE,
  "rateLimitEnabled" BOOLEAN NOT NULL DEFAULT TRUE,
  "emailNotificationsEnabled" BOOLEAN NOT NULL DEFAULT FALSE,
  "recaptchaVersion" VARCHAR(2) NOT NULL DEFAULT 'v2',
  "recaptchaSiteKey" VARCHAR(120) NOT NULL DEFAULT '',
  "recaptchaSecretEncrypted" TEXT,
  "recaptchaMinScore" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TestimonialSecuritySetting_pkey" PRIMARY KEY ("id")
);

INSERT INTO "TestimonialSecuritySetting" ("id", "updatedAt")
VALUES (1, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;
