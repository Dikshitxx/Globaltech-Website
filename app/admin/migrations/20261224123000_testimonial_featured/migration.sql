ALTER TABLE "Testimonial"
  ADD COLUMN IF NOT EXISTS "featured" BOOLEAN NOT NULL DEFAULT FALSE;

-- Keep the existing active sample stories visible on the homepage after
-- introducing the explicit homepage feature control.
UPDATE "Testimonial"
SET "featured" = TRUE
WHERE "active" = TRUE AND "sample" = TRUE;

CREATE INDEX IF NOT EXISTS "Testimonial_active_featured_displayOrder_id_idx"
  ON "Testimonial"("active", "featured", "displayOrder", "id");
