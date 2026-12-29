import type { Metadata } from "next";
import Footer from "@/components/layout/footer";
import BlogExplorer from "@/components/blog/blog-explorer";
import { getFeaturedBlogPost } from "@/lib/blog-posts.shared";
import { getFeaturedPublicBlogPost, getPublicBlogCategories, getPublicBlogPostsPage } from "@/lib/blog-posts";
import { getPublishedCmsPage } from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedCmsPage("BLOG");
  const title = page?.metaTitle || `${page?.title || "Insights & Perspectives"} | GlobalTech`;
  const description = page?.metaDescription || "Ideas, insights, and perspectives on technology, innovation, and digital transformation from GlobalTech.";
  const image = page?.ogImage && /^\/(?:media|images)\/[\w./()-]+$/.test(page.ogImage) && !page.ogImage.includes("..") ? page.ogImage : undefined;
  return {
    title,
    description,
    keywords: page?.metaKeywords || undefined,
    alternates: { canonical: "/blogs" },
    openGraph: { title, description, type: "website", url: "/blogs", images: image ? [image] : undefined },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

export default async function BlogsPage() {
  const [archive, page, featured, categories] = await Promise.all([
    getPublicBlogPostsPage({ take: 12 }),
    getPublishedCmsPage("BLOG"),
    getFeaturedPublicBlogPost(),
    getPublicBlogCategories(),
  ]);
  const featuredPost = featured ?? getFeaturedBlogPost(archive.posts);
  const posts = [...new Map([...archive.posts, ...(featuredPost ? [featuredPost] : [])].map((post) => [post.slug, post])).values()];

  return (
    <>
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-[1240px] px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-16 lg:px-10 lg:pb-24 lg:pt-20">
          <header className="editorial-reveal relative isolate mb-10 overflow-hidden rounded-[28px] border border-[#DCE7F3] bg-white/70 px-6 py-10 shadow-[0_10px_40px_rgba(15,39,70,0.045)] sm:mb-12 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-32 h-[24rem] w-[24rem] rounded-full border border-[#1685E8]/10 sm:right-12"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-20 h-[17rem] w-[17rem] rounded-full border border-[#1685E8]/10 sm:right-24"
            />
            <div className="relative max-w-3xl">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C7DDF8] bg-white/85 px-3.5 py-2 text-xs font-semibold text-[#087BEE] sm:text-sm">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#1685E8]" />
                GlobalTech editorial
              </p>
              <h1 className="mb-4 text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.06em] text-[#111827]">
                {page?.title || "Insights & Perspectives"}
              </h1>
              {page?.contentHtml ? (
                <div className="m-0 max-w-2xl text-base leading-7 text-[#64748B] sm:text-lg sm:leading-8" dangerouslySetInnerHTML={{ __html: page.contentHtml }} />
              ) : (
                <p className="m-0 max-w-2xl text-base leading-7 text-[#64748B] sm:text-lg sm:leading-8">Ideas, insights, and perspectives on technology, innovation, and digital transformation.</p>
              )}
            </div>
          </header>

          {!featuredPost && (
            <section aria-labelledby="featured-insight-heading" className="mb-14 sm:mb-16">
              <div className="editorial-reveal grid overflow-hidden rounded-[26px] border border-[#DCE7F3] bg-white shadow-[0_14px_44px_rgba(15,39,70,0.06)] lg:grid-cols-[1.08fr_0.92fr]">
                <div
                  aria-hidden="true"
                  className="relative flex min-h-[240px] items-center justify-center overflow-hidden bg-[#EAF3FF] sm:min-h-[300px] lg:min-h-[360px]"
                >
                  <div className="absolute h-[230px] w-[230px] rounded-full border border-[#1685E8]/15 sm:h-[290px] sm:w-[290px]" />
                  <div className="absolute h-[170px] w-[170px] rounded-full border border-[#1685E8]/20 sm:h-[220px] sm:w-[220px]" />
                  <div className="absolute h-[110px] w-[110px] rounded-full bg-[#1685E8]/[0.07] sm:h-[140px] sm:w-[140px]" />
                  <span className="relative grid h-12 w-12 place-items-center rounded-2xl border border-white/80 bg-white/75 text-[#087BEE] shadow-sm">
                    <svg
                      aria-hidden="true"
                      className="h-6 w-6 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.4]"
                      viewBox="0 0 24 24"
                    >
                      <path d="M5 4.75h9.5L19 9.25v10A1.75 1.75 0 0 1 17.25 21h-12A1.75 1.75 0 0 1 3.5 19.25v-12A2.5 2.5 0 0 1 6 4.75Z" />
                      <path d="M14 5v5h5M7.5 14h7M7.5 17h5" />
                    </svg>
                  </span>
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-10 xl:p-12">
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">
                    Featured insight
                  </p>
                  <h2
                    className="mb-3 text-2xl font-semibold tracking-[-0.04em] text-[#111827] sm:text-3xl"
                    id="featured-insight-heading"
                  >
                    A thoughtful space for what&apos;s next.
                  </h2>
                  <p className="m-0 max-w-xl text-sm leading-6 text-[#64748B] sm:text-base sm:leading-7">
                    Our featured story will appear here when the first article is
                    published. Explore the archive below for the latest from our
                    team.
                  </p>
                </div>
              </div>
            </section>
          )}

          <BlogExplorer posts={posts} featuredPost={featuredPost} categories={categories} hasMore={archive.hasMore} nextSkip={archive.posts.length} />
        </div>
      </main>
      <Footer />
    </>
  );
}
