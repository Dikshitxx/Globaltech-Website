ALTER TABLE "TeamMember"
  ADD COLUMN "departmentOrder" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX "TeamMember_published_departmentOrder_department_displayOrder_id_idx"
  ON "TeamMember"("published", "departmentOrder", "department", "displayOrder", "id");
