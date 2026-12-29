import "dotenv/config";
import { getDemoBlogPostsForImport } from "@/data/blog-posts";
import { importDemoBlogPosts } from "@/lib/blog-import";
import { prisma } from "@/lib/prisma";
import type { PrismaClient } from "../generated/prisma/client";

const posts = getDemoBlogPostsForImport();
async function main() {
  if (!process.argv.includes("--apply")) {
    console.log(`Dry run: ${posts.length} demo posts will be inserted as drafts. Run with --apply after the blog migration is approved and applied.`);
    return;
  }

  const db = prisma as unknown as PrismaClient;
  try {
    const result = await db.$transaction((tx) => importDemoBlogPosts(tx, posts));
    console.log(`Imported ${result.created} drafts; skipped ${result.skipped} existing slugs.`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error("Blog demo import failed.", error);
  process.exitCode = 1;
});
