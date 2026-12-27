-- CreateTable
CREATE TABLE "NewsletterSubscriber" (
    "id" SERIAL NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "confirmationTokenHash" CHAR(64),
    "confirmationExpiresAt" TIMESTAMP(3),
    "confirmationSentAt" TIMESTAMP(3),
    "unsubscribeTokenHash" CHAR(64) NOT NULL,
    "confirmedAt" TIMESTAMP(3),
    "unsubscribedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NewsletterSubscriber_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "NewsletterSubscriber_email_key" ON "NewsletterSubscriber"("email");

-- CreateIndex
CREATE UNIQUE INDEX "NewsletterSubscriber_confirmationTokenHash_key" ON "NewsletterSubscriber"("confirmationTokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "NewsletterSubscriber_unsubscribeTokenHash_key" ON "NewsletterSubscriber"("unsubscribeTokenHash");

-- CreateIndex
CREATE INDEX "NewsletterSubscriber_confirmedAt_unsubscribedAt_idx" ON "NewsletterSubscriber"("confirmedAt", "unsubscribedAt");

-- CreateIndex
CREATE INDEX "NewsletterSubscriber_confirmationExpiresAt_idx" ON "NewsletterSubscriber"("confirmationExpiresAt");
