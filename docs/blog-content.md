# Blog content

`data/blog-posts.ts` is the single source for homepage, listing, and article content. Add a real article to the `blogPosts` array there; only entries with `status: "published"` are visible or included in search, category filters, related articles, and SEO output.

Use a stable, lowercase `slug`, a real publication date, an accurate cover image and alt description, and the final excerpt and article copy. Keep image files in `public/images/blog/` and reference them with paths such as `/images/blog/filename.webp`. Set `featured: true` on at most one article to choose the highlighted story; otherwise the newest published article is featured.

The `content` field supports paragraphs with optional inline links, level-two and level-three headings, ordered and unordered lists, quotations, code blocks, images with captions, and tables. Heading IDs and the table of contents are generated from heading text. If an author is not available, omit `author` rather than adding placeholder attribution.

Keep new real articles in `draft` until their content and imagery are approved. The separate demo articles are visibly marked and appear during local development. Production builds exclude them unless `BLOG_DEMO_CONTENT=true` is set.
