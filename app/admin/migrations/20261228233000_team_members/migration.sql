CREATE TABLE "TeamMember" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(191) NOT NULL,
    "position" VARCHAR(191) NOT NULL,
    "department" VARCHAR(120) NOT NULL,
    "image" VARCHAR(512),
    "bio" TEXT,
    "email" VARCHAR(254),
    "linkedInUrl" VARCHAR(512),
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "TeamMember_department_published_displayOrder_id_idx"
    ON "TeamMember"("department", "published", "displayOrder", "id");
CREATE INDEX "TeamMember_published_displayOrder_id_idx"
    ON "TeamMember"("published", "displayOrder", "id");
