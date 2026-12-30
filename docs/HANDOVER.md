# GlobalTech developer handover

## Project architecture

GlobalTech is a Next.js App Router application. Server pages and route handlers use Prisma for content and admin data; client components handle browser interaction. Authentication, permissions, blog/CMS workflows, and uploads live in the existing `app/`, `components/`, `lib/`, and `public/uploads/` paths.

The PostgreSQL contract remains in `app/admin/schema.prisma`, `prisma.config.ts`, and `app/admin/migrations/`. The separate MySQL contract is `app/admin/schema.mysql.prisma`, `prisma.mysql.config.ts`, and `app/admin/migrations-mysql/`. Both Prisma clients are generated into separate directories. At runtime, `DATABASE_URL` selects the adapter: `postgresql://` or `postgres://` uses PostgreSQL; `mysql://` uses the MariaDB driver adapter for MySQL or MariaDB. The MySQL Prisma CLI config reads `MYSQL_DATABASE_URL` from the ignored local `.env.mysql.local` file; it does not read or replace the PostgreSQL `DATABASE_URL` value.

## Technology requirements

- Node.js 20.9 or later. Phase 4 checks ran with Node.js 24.14.1.
- npm 11 or later is used by this repository.
- Prisma CLI and client 7.10.1.
- The target production engine is Oracle MySQL 8.0.46 with InnoDB and `utf8mb4`.
- The isolated database test used MariaDB 10.11.20. That verifies MariaDB behavior and does not establish Oracle MySQL 8.0.46 test coverage.

## Environment variables

The application reads these existing variables; Phase 4 adds no new required runtime variable. `PHASE4_TEST_DATABASE_URL` is an optional test-only variable.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Runtime database URL. Use a PostgreSQL URL or a MySQL URL; keep credentials in the server environment. |
| `MYSQL_DATABASE_URL` | MySQL Prisma CLI URL, loaded from ignored `.env.mysql.local` for local MySQL work. |
| `RECAPTCHA_ENCRYPTION_KEY` | Key used to encrypt the stored reCAPTCHA secret. |
| `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`, `ADMIN_BOOTSTRAP_PHONE` | One-time initial Super Admin creation values. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | SMTP transport and sender. |
| `CONTACT_NOTIFICATION_EMAIL`, `CONTACT_EMAIL_SALES`, `CONTACT_EMAIL_SUPPORT`, `CONTACT_EMAIL_HR`, `CONTACT_EMAIL_GENERAL` | Contact routing. |
| `NEXT_PUBLIC_SITE_URL`, `EMAIL_LOGO_URL`, `TRUSTED_CLIENT_IP_HEADER` | Public URL, optional email logo, and optional trusted proxy header. |
| `BLOG_DEMO_CONTENT` | Legacy optional setting retained in `.env.example`; database blog posts are managed in the CMS. |
| `TEAM_SEED_TARGET`, `TEAM_SEED_SAIF_EMAIL`, `TEAM_SEED_SAIF_LINKEDIN` | Explicit target and optional local team seed values. |
| `PHASE4_TEST_DATABASE_URL` | Optional test-only URL. Integration tests accept only localhost and the isolated `globaltech_phase4_test` database. |
| `PHASE4_MYSQL_TEST_DATABASE_URL` | Optional MySQL integration-test URL. Tests accept only localhost and `globaltech_mysql_test`. |
| `PHASE4_POSTGRES_SOURCE_URL` | Isolated local PostgreSQL source URL for `db:import:phase4-test`; it accepts only `127.0.0.1:55433/globaltech_phase1_test`. |

Set only the database URL needed by the process. Do not place a production URL in a developer shell used for migration commands.

## MySQL schema setup and migrations

`prisma.mysql.config.ts` selects the MySQL schema and the independent `app/admin/migrations-mysql/` history. `20261229190000_mysql_baseline` creates the full schema; `20261229191000_mysql_invariants` documents the application-enforced self-relation rule; `20261229200000_mysql_text_defaults` removes the two legacy `TEXT` defaults only when present. Do not point the PostgreSQL config at the MySQL history or the MySQL config at PostgreSQL migrations.

For a fresh MySQL database, create the empty database with the intended owner, `utf8mb4` character set, and `utf8mb4_unicode_ci` collation, then set `MYSQL_DATABASE_URL` for the Prisma CLI (locally, put it in ignored `.env.mysql.local`) and run:

```powershell
npm run prisma:generate:mysql
npm run db:deploy:mysql
```

For a reviewed schema change during development, use a disposable MySQL development database:

```powershell
npx prisma migrate dev --config prisma.mysql.config.ts --name describe_change
npx prisma migrate status --config prisma.mysql.config.ts
```

Commit the new migration under `app/admin/migrations-mysql/` along with the schema change. On a deployment target, first take and verify a backup, then run `npm run db:deploy:mysql`; do not use `migrate dev` there. The PostgreSQL commands are separately named `db:migrate:postgresql` and `db:deploy:postgresql`.

`npm run prisma:generate` generates both clients. `npm run build` invokes this through `prebuild`. The feature branch keeps the existing PostgreSQL `vercel-build` path for the existing PostgreSQL testing setup; it is not the MySQL production deployment command.

## PostgreSQL-to-MySQL data transfer

Schema migration and data transfer are separate. The local verification command `npm run db:import:phase4-test` loads the isolated source URL from ignored `.env.postgres-source.local` and the MySQL target URL from ignored `.env.mysql.local`. It is deliberately restricted to `127.0.0.1:55433/globaltech_phase1_test` and `127.0.0.1:3306/globaltech_mysql_test`. It copies service categories, services, service images/relations, and only the eight canonical demo blog posts with their referenced categories and tags. It preserves IDs, timestamps, JSON arrays, tag links, publishing flags, and asset URLs; a second run verifies existing rows and does not overwrite them. It refuses target-only content. It does not copy user/auth records or operational data.

The isolated PostgreSQL source currently has no Product or Category rows. `npm run products:migrate` separately seeds the six approved static product records and four product categories from `data/products.data.ts`; it does not claim those records came from PostgreSQL. For an actual production conversion, inventory and transfer users and password/session policy, RBAC records, clients, testimonials, team, products, services, blog content, CMS settings, contact records, newsletter subscriptions, and dates only after a backup and a reviewed mapping. Preserve primary-key relationships or build explicit old-to-new ID maps before transferring relation tables.

PostgreSQL scalar arrays in Product and Service are represented as JSON arrays in the MySQL schema. Transfer each array as a JSON array, not a comma-separated string. Product feature objects remain JSON. Keep UTC semantics for timestamps; MySQL `DATETIME(3)` has no timezone marker, so write and read values as UTC. The generated tables use `utf8mb4_unicode_ci`; its case- and accent-insensitive comparisons can differ from PostgreSQL. Email inputs and slugs should continue to be normalized by the application.

Eight demo blog records in `data/blog-posts.ts` are imported as drafts by `scripts/import-demo-blog-posts.ts`; it skips existing slugs and never overwrites a matching post. Do not publish those demos as part of a production data copy. Review category/tag mappings and verify post counts and publication flags after any deliberate import.

The MySQL `20261229191000_mysql_invariants` migration is a documented no-op. Product and Service APIs reject self-relations before writing. MariaDB 10.11 rejected the equivalent `CHECK` constraints because the checked relation columns participate in cascading foreign keys. The self-relation rule is therefore application-enforced in this migration history; a future database-level constraint needs separate compatibility testing on both target engines. The MySQL schema omits database defaults for the two non-null `TEXT` fields `ContentPage.content` and `SiteSettings.mapEmbed`; the application supplies those values on writes because Oracle MySQL rejects the literal defaults in the generated baseline.

## Uploaded files and persistent storage

Uploads are written to `public/uploads/` on local disk and database rows store their URLs. File transfer is separate from database transfer. Copy the entire upload tree with permissions and ownership preserved, keep it on a persistent server volume, and include it in the backup plan. Do not use ephemeral or instance-local storage if more than one application instance must serve the same files. Verify a sample of database-referenced files after transfer.

## Sample testimonials

Rows marked `sample=true` are layout-preview content and must never be presented as genuine client endorsements. The public testimonial query requires `APPROVED` and `active=true` but does not filter out samples; returned samples receive a visible “Sample content for layout preview” notice. Before launch, replace sample rows with verified, consented testimonials or remove them.

## Backup and restore

Before migration or data transfer, create a timestamped backup outside the application checkout. For a MySQL database, a typical command is:

```powershell
mysqldump --single-transaction --routines --triggers --events --default-character-set=utf8mb4 --host=DB_HOST --user=DB_USER DB_NAME > DB_NAME-YYYYMMDD-HHMMSS.sql
```

Enter credentials through a protected client option file or prompt, not in shell history. Verify the file is readable and non-empty; where practical, restore it into a separate disposable database and compare table and row counts. Back up `public/uploads/` separately and verify a file manifest.

Restore a verified dump into an intentionally selected empty recovery database:

```powershell
mysql --host=DB_HOST --user=DB_USER DB_NAME < DB_NAME-YYYYMMDD-HHMMSS.sql
```

These are templates; replace placeholders locally and never paste credentials into Git or handover notes. MySQL DDL may commit independently of a surrounding transaction. If deployment fails, stop and inspect `_prisma_migrations` plus `INFORMATION_SCHEMA` before taking action. Never use `migrate reset` or drop tables. Mark a migration rolled back only when every partial object is confirmed to have come from that failed migration and the migration is safe to replay; otherwise prepare a reviewed forward migration or restore a verified backup into a separate recovery database. Require an empty Prisma schema diff before continuing.

## Production build and start

After the database schema and required environment are configured:

```powershell
npm ci
npm run prisma:generate:mysql
npm run db:deploy:mysql
npm run build
npm start
```

Keep the runtime process on the same persistent host or network as the MySQL database. The actual production host, TLS, firewall, database user grants, secrets, SMTP, DNS, persistent upload mount, backup schedule, and monitoring are mentor-managed deployment work.

## Verification limits and outstanding requirements

- Oracle MySQL 8.0.46 was verified at `127.0.0.1:3306`. All three migrations were applied to `globaltech_mysql_test` and to a new empty `globaltech_phase4_test`; both have an empty schema diff. The empty database has 34 tables, 111 indexes, and 22 foreign keys. The full integration suite passed 27/27 tests against `globaltech_phase4_test`.
- An earlier test run wrote fixtures to `globaltech_mysql_test`; those identifiable fixtures were removed and the imported content counts were restored. No further tests were run against that database.
- The local PostgreSQL source clone contained 7 services and no Product or Category rows. The importer copied those services and only the eight canonical demo drafts; product content was separately seeded from the static product catalog.
- The local test import excludes temporary Phase 2/3 API test posts from the PostgreSQL clone. One imported demo image path, `/images/software-dashboard.jpg`, is absent from the current `public/` tree and remains a content asset follow-up.
- No production database import or upload transfer is included in these test-database checks.
- Uploaded files remain disk-backed and require persistent storage and backups.
- The existing PostgreSQL migration history is preserved; it is not interchangeable with the MySQL history.

## Mentor handover checklist

1. Confirm the final destination is Oracle MySQL 8.0.46, InnoDB, `utf8mb4`, and `utf8mb4_unicode_ci`; create a least-privilege database user.
2. Set the production `DATABASE_URL` as a secret and verify its host and database name from the server without printing credentials.
3. Back up the destination and confirm the restore process into a separate recovery database.
4. Review `app/admin/schema.mysql.prisma` and all `app/admin/migrations-mysql/` files, then deploy the MySQL migration history to the intended empty database.
5. Transfer existing records with a reviewed field/relationship mapping, keeping dates in UTC and PostgreSQL arrays as JSON arrays. Do not publish demo blog posts.
6. Copy `public/uploads/` to persistent storage and verify files referenced by transferred records.
7. Supply authentication, reCAPTCHA, SMTP, site URL, and contact-routing environment variables; create or verify the Super Admin account.
8. Build and start the application on the target host, then manually verify login/permissions, admin CRUD, public blog search/schedules, CMS pages/FAQs/home layout, product/service content, uploads, contact submissions, and email configuration.
9. Capture migration status, row/file counts, application logs, and a post-deployment backup before opening public traffic.
