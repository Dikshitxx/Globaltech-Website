CREATE TABLE "DatabaseLock" (
    "key" VARCHAR(64) NOT NULL,

    CONSTRAINT "DatabaseLock_pkey" PRIMARY KEY ("key")
);

INSERT INTO "DatabaseLock" ("key") VALUES
    ('staff-super-admin'),
    ('team-ceo'),
    ('team-seed');
