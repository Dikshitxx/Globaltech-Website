CREATE TABLE IF NOT EXISTS "Client" (
  "id" SERIAL NOT NULL,
  "name" VARCHAR(191) NOT NULL,
  "logo" VARCHAR(512) NOT NULL,
  "logoAlt" VARCHAR(255) NOT NULL DEFAULT '',
  "position" INTEGER NOT NULL DEFAULT 0,
  "active" BOOLEAN NOT NULL DEFAULT FALSE,
  "featured" BOOLEAN NOT NULL DEFAULT FALSE,
  "onClientsPage" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "Client_active_featured_position_id_idx"
  ON "Client"("active", "featured", "position", "id");
CREATE INDEX IF NOT EXISTS "Client_active_onClientsPage_position_id_idx"
  ON "Client"("active", "onClientsPage", "position", "id");
CREATE INDEX IF NOT EXISTS "Client_position_id_idx"
  ON "Client"("position", "id");

INSERT INTO "Client" ("name", "logo", "logoAlt", "position", "active", "featured", "onClientsPage", "updatedAt")
SELECT seed."name", seed."logo", seed."logoAlt", seed."position", seed."active", seed."featured", seed."onClientsPage", CURRENT_TIMESTAMP
FROM (VALUES
  ('A.K Books & Educational Enterprises', '/images/clients/ak-books.png', 'A.K Books & Educational Enterprises logo', 10, TRUE, TRUE, FALSE),
  ('Highlander Coffeebean Direct', '/images/clients/highlander-coffeebean.png', 'Highlander Coffeebean Direct logo', 20, TRUE, TRUE, FALSE),
  ('Alishan Banquet & Lounge', '/images/clients/alishan-banquet.png', 'Alishan Banquet & Lounge logo', 30, TRUE, TRUE, FALSE),
  ('Rhythm Neuropsychiatry Hospital and Research Center', '/images/clients/rhythm-hospital.png', 'Rhythm Neuropsychiatry Hospital and Research Center logo', 40, TRUE, TRUE, FALSE),
  ('Well Nepal Travel', '/images/clients/well-nepal-travel.png', 'Well Nepal Travel logo', 50, TRUE, TRUE, FALSE),
  ('National Digital Cable', '/images/clients/national-digital-cable.png', 'National Digital Cable logo', 60, TRUE, TRUE, FALSE),
  ('CG Electronics / Chaudhary Group', '/images/clients/cg-electronics.png', 'CG Electronics / Chaudhary Group logo', 70, TRUE, FALSE, TRUE),
  ('Case Construction', '/images/clients/case-construction.png', 'Case Construction logo', 80, TRUE, FALSE, TRUE),
  ('Mahanagar Yatayat', '/images/clients/mahanagar-yatayat.png', 'Mahanagar Yatayat logo', 90, TRUE, FALSE, TRUE),
  ('AP1 HD', '/images/clients/ap1-hd.png', 'AP1 HD logo', 100, TRUE, FALSE, TRUE),
  ('BFBS Radio', '/images/clients/bfbs-radio.png', 'BFBS Radio logo', 110, TRUE, FALSE, TRUE),
  ('Biomed International', '/images/clients/biomed-international.png', 'Biomed International logo', 120, TRUE, FALSE, TRUE)
) AS seed("name", "logo", "logoAlt", "position", "active", "featured", "onClientsPage")
WHERE NOT EXISTS (
  SELECT 1 FROM "Client" existing WHERE existing."name" = seed."name" AND existing."logo" = seed."logo"
);

CREATE TABLE IF NOT EXISTS "Testimonial" (
  "id" SERIAL NOT NULL,
  "quote" TEXT NOT NULL,
  "clientName" VARCHAR(191) NOT NULL,
  "position" VARCHAR(191),
  "company" VARCHAR(191),
  "companyLogo" VARCHAR(512),
  "clientType" VARCHAR(80) NOT NULL,
  "city" VARCHAR(120) NOT NULL,
  "latitude" DOUBLE PRECISION NOT NULL,
  "longitude" DOUBLE PRECISION NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT FALSE,
  "sample" BOOLEAN NOT NULL DEFAULT FALSE,
  "displayOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Testimonial_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "Testimonial_active_displayOrder_id_idx"
  ON "Testimonial"("active", "displayOrder", "id");
CREATE INDEX IF NOT EXISTS "Testimonial_active_sample_displayOrder_id_idx"
  ON "Testimonial"("active", "sample", "displayOrder", "id");

INSERT INTO "Testimonial" ("quote", "clientName", "position", "company", "clientType", "city", "latitude", "longitude", "active", "sample", "displayOrder", "updatedAt")
SELECT seed."quote", seed."clientName", seed."position", seed."company", seed."clientType", seed."city", seed."latitude", seed."longitude", TRUE, TRUE, seed."displayOrder", CURRENT_TIMESTAMP
FROM (VALUES
  ('The move to a new business system felt clear from planning through rollout. The team kept our people informed and confident at every step.', 'Demo Client 01', 'Operations Director', 'Sample Organisation 01', 'Bank', 'Kathmandu', 27.7172, 85.324, 10),
  ('Support feels like a real partnership. When a challenge comes up, we get practical advice and a team that stays with us until it is resolved.', 'Demo Client 02', 'Managing Director', 'Sample Organisation 02', 'Healthcare', 'Lalitpur', 27.6588, 85.3247, 20),
  ('Our team now has a simpler way to keep everyday work organised and make decisions with confidence.', 'Demo Client 03', 'Finance Lead', 'Sample Organisation 03', 'Finance', 'Pokhara', 28.2096, 83.9856, 30),
  ('We value the thoughtful guidance as much as the technical work. Each stage is explained clearly and shaped around how our business works.', 'Demo Client 04', 'Business Manager', 'Sample Organisation 04', 'Business', 'Biratnagar', 26.4525, 87.2718, 40),
  ('From the first conversation to handover, the experience has been responsive, practical and well organised.', 'Demo Client 05', 'Project Lead', 'Sample Organisation 05', 'Retail', 'Butwal', 27.7006, 83.4484, 50),
  ('The tools we rely on now work together in a way that feels straightforward for our whole team.', 'Demo Client 06', 'IT Manager', 'Sample Organisation 06', 'Technology', 'Dharan', 26.8125, 87.2837, 60)
) AS seed("quote", "clientName", "position", "company", "clientType", "city", "latitude", "longitude", "displayOrder")
WHERE NOT EXISTS (
  SELECT 1 FROM "Testimonial" existing WHERE existing."clientName" = seed."clientName" AND existing."quote" = seed."quote"
);
