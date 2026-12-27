CREATE TABLE "ContactMessage" (
  "id" SERIAL NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "email" VARCHAR(254) NOT NULL,
  "phone" VARCHAR(40),
  "subject" VARCHAR(191) NOT NULL,
  "message" TEXT NOT NULL,
  "source" VARCHAR(24) NOT NULL DEFAULT 'contact',
  "read" BOOLEAN NOT NULL DEFAULT false,
  "readAt" TIMESTAMP(3),
  "reply" TEXT,
  "repliedAt" TIMESTAMP(3),
  "repliedById" INTEGER,
  "productId" INTEGER,
  "serviceId" INTEGER,
  "submissionToken" VARCHAR(36) NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ContactMessage_submissionToken_key" ON "ContactMessage"("submissionToken");
CREATE INDEX "ContactMessage_read_createdAt_idx" ON "ContactMessage"("read", "createdAt");
CREATE INDEX "ContactMessage_createdAt_idx" ON "ContactMessage"("createdAt");
CREATE INDEX "ContactMessage_name_idx" ON "ContactMessage"("name");
CREATE INDEX "ContactMessage_email_idx" ON "ContactMessage"("email");
CREATE INDEX "ContactMessage_subject_idx" ON "ContactMessage"("subject");
CREATE INDEX "ContactMessage_repliedById_idx" ON "ContactMessage"("repliedById");
CREATE INDEX "ContactMessage_productId_idx" ON "ContactMessage"("productId");
CREATE INDEX "ContactMessage_serviceId_idx" ON "ContactMessage"("serviceId");

ALTER TABLE "ContactMessage"
  ADD CONSTRAINT "ContactMessage_repliedById_fkey"
  FOREIGN KEY ("repliedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ContactMessage"
  ADD CONSTRAINT "ContactMessage_productId_fkey"
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ContactMessage"
  ADD CONSTRAINT "ContactMessage_serviceId_fkey"
  FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE SET NULL ON UPDATE CASCADE;
