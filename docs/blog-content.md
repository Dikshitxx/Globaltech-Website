# Blog content

Blog posts are stored in the database and managed through the admin blog tools. The public archive and article pages query published posts from Prisma; there is no static `blogPosts` array or demo-content environment toggle in the runtime path.

`data/blog-posts.ts` contains the eight demo article records used by `scripts/import-demo-blog-posts.ts`. The importer creates missing posts as drafts and skips existing slugs, so it can be re-run without publishing or overwriting existing content. Keep approved production copy in the CMS and publish it there only after review.

Use a stable, lowercase slug, a real publication date, an accurate cover image and alt description, and final excerpt and article copy. The `content` field supports paragraphs, links, level-two and level-three headings, lists, quotations, code blocks, images with captions, and tables. Heading IDs and the table of contents are generated from heading text. Omit author attribution when a real author is not available.

Blog media is currently saved under `public/uploads/` and referenced from database records by URL. Those files are tracked in Git today; this local filesystem storage is not durable or shared across instances on serverless hosting. Review the storage decision in `docs/HANDOVER.md` before deployment.
