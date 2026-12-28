ALTER TABLE "TeamMember"
  ADD COLUMN "seedKey" VARCHAR(80),
  ADD COLUMN "whatsapp" VARCHAR(15);

CREATE UNIQUE INDEX "TeamMember_seedKey_key" ON "TeamMember"("seedKey");
