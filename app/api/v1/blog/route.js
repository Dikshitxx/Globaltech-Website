import { HttpError, route } from "@/lib/api";
import { getPublicBlogPostsPage } from "@/lib/blog-posts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = route(async (request) => {
  const params = new URL(request.url).searchParams;
  const rawSkip = params.get("skip") ?? "0";
  if (!/^\d{1,6}$/.test(rawSkip)) throw new HttpError(422, "Choose a valid archive position.");
  const skip = Number(rawSkip);
  if (!Number.isSafeInteger(skip) || skip > 100_000) throw new HttpError(422, "Choose a valid archive position.");
  const query = (params.get("q") ?? "").trim();
  const category = (params.get("category") ?? "").trim();
  if (query.length > 100 || category.length > 80) throw new HttpError(422, "Choose valid archive filters.");
  const page = await getPublicBlogPostsPage({ skip, take: 12, query, category: category || undefined });
  return Response.json(page, { headers: { "Cache-Control": "private, no-store" } });
});
