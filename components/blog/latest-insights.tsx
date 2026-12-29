import Link from "next/link";
import { BlogCard, ArrowIcon } from "@/components/blog/blog-card";
import { getLatestPublicBlogPosts } from "@/lib/blog-posts";
import type { BlogPost } from "@/lib/blog-posts.shared";

export default async function LatestInsights() {
  const posts = await getLatestPublicBlogPosts(3) as BlogPost[];

  return (
    <section
      aria-labelledby="latest-insights-heading"
      className="relative isolate overflow-hidden"
    >
      <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
        <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">
              From the GlobalTech team
            </p>
            <h2
              className="mb-3 text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking-[-0.045em] text-[#111827]"
              id="latest-insights-heading"
            >
              Latest Insights
            </h2>
            <p className="m-0 text-base leading-7 text-[#64748B] sm:text-lg sm:leading-8">
              Explore ideas, insights, and perspectives on technology, innovation,
              and digital transformation.
            </p>
          </div>
          <Link
            className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-[#C7DDF8] bg-white/80 px-4 text-sm font-semibold text-[#087BEE] transition-[background-color,transform,border-color] hover:-translate-y-0.5 hover:border-[#087BEE] hover:bg-[#F6FAFF] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
            href="/blogs"
          >
            View All Articles
            <ArrowIcon />
          </Link>
        </div>

        {posts.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {posts.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-5 rounded-[22px] border border-[#DCE7F3] bg-white/75 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="flex items-start gap-4">
              <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EEF5FF] text-[#087BEE]">
                <svg
                  aria-hidden="true"
                  className="h-5 w-5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.5]"
                  viewBox="0 0 24 24"
                >
                  <path d="M5 4.75h9.5L19 9.25v10A1.75 1.75 0 0 1 17.25 21h-12A1.75 1.75 0 0 1 3.5 19.25v-12A2.5 2.5 0 0 1 6 4.75Z" />
                  <path d="M14 5v5h5M7.5 14h7M7.5 17h5" />
                </svg>
              </span>
              <div>
                <h3 className="mb-1 text-base font-semibold tracking-[-0.02em] text-[#111827]">
                  New perspectives are on the way.
                </h3>
                <p className="m-0 text-sm leading-6 text-[#64748B]">
                  There are no published articles yet. Visit the insights page to
                  check back for new stories from GlobalTech.
                </p>
              </div>
            </div>
            <Link
              className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-[#087BEE] transition-colors hover:text-[#0564C7] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] sm:ml-14 lg:min-h-10"
              href="/blogs"
            >
              Visit insights
              <ArrowIcon />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
