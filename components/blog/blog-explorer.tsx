"use client";

import { useMemo, useState } from "react";
import { BlogCard, FeaturedBlogArticle } from "@/components/blog/blog-card";
import { BlogEmptyState } from "@/components/blog/blog-empty-state";
import { getBlogCategories, type BlogPost } from "@/lib/blog-posts.shared";

const ALL_CATEGORIES = "All Articles";
const PAGE_SIZE = 6;

export default function BlogExplorer({
  posts,
  featuredPost,
}: {
  posts: BlogPost[];
  featuredPost?: BlogPost;
}) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORIES);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const articles = useMemo(
    () => posts.filter((post) => post.slug !== featuredPost?.slug),
    [featuredPost?.slug, posts],
  );
  const categories = useMemo(() => getBlogCategories(posts), [posts]);
  const hasActiveFilters = Boolean(query.trim()) || activeCategory !== ALL_CATEGORIES;
  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const sourcePosts = hasActiveFilters ? posts : articles;

    return sourcePosts.filter((post) => {
      const matchesCategory =
        activeCategory === ALL_CATEGORIES || post.category === activeCategory;
      const searchableContent = [
        post.title,
        post.excerpt,
        post.category,
        ...post.tags,
      ]
        .join(" ")
        .toLocaleLowerCase();

      return matchesCategory && searchableContent.includes(normalizedQuery);
    });
  }, [activeCategory, articles, hasActiveFilters, posts, query]);
  const visiblePosts = filteredPosts.slice(0, visibleCount);

  function clearFilters() {
    setQuery("");
    setActiveCategory(ALL_CATEGORIES);
    setVisibleCount(PAGE_SIZE);
  }

  return (
    <>
      {featuredPost && !hasActiveFilters && (
        <section aria-labelledby="featured-insight-heading" className="mb-14 sm:mb-16">
          <FeaturedBlogArticle post={featuredPost} />
        </section>
      )}
      <section aria-labelledby="browse-insights-heading">
      <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#1685E8]">
            The archive
          </p>
          <h2
            className="m-0 text-[clamp(1.75rem,3vw,2.35rem)] font-semibold tracking-[-0.04em] text-[#111827]"
            id="browse-insights-heading"
          >
            Browse all insights
          </h2>
        </div>
        <label className="relative block w-full lg:max-w-[360px]">
          <span className="sr-only">Search articles</span>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 fill-none stroke-[#64748B] [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.7]"
            viewBox="0 0 24 24"
          >
            <circle cx="10.8" cy="10.8" r="6.3" />
            <path d="m15.5 15.5 4.2 4.2" />
          </svg>
          <input
            className="min-h-12 w-full rounded-full border border-[#DCE5F0] bg-white/90 py-2 pl-11 pr-14 text-sm text-[#111827] outline-none transition-[border-color,box-shadow] placeholder:text-[#94A3B8] focus:border-[#1685E8] focus:shadow-[0_0_0_3px_rgba(22,133,232,0.12)] lg:pr-12"
            onChange={(event) => {
              setQuery(event.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Search articles, topics, tags..."
            type="search"
            value={query}
          />
          {query && (
            <button
              aria-label="Clear search"
              className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-[#64748B] transition-colors hover:bg-[#EEF5FF] hover:text-[#087BEE] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#087BEE] lg:right-2 lg:h-8 lg:w-8"
              onClick={() => {
                setQuery("");
                setVisibleCount(PAGE_SIZE);
              }}
              type="button"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-width:1.8]"
                viewBox="0 0 16 16"
              >
                <path d="m4 4 8 8m0-8-8 8" />
              </svg>
            </button>
          )}
        </label>
      </div>

      <div
        aria-label="Filter articles by category"
        className="mb-7 flex flex-wrap gap-2"
        role="group"
      >
        {[ALL_CATEGORIES, ...categories].map((category) => {
          const isActive = category === activeCategory;

          return (
            <button
              aria-pressed={isActive}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-sm font-semibold transition-[background-color,border-color,color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] motion-reduce:transition-none lg:min-h-10 ${
                isActive
                  ? "border-[#087BEE] bg-[#087BEE] text-white shadow-[0_7px_18px_rgba(8,123,238,0.18)]"
                  : "border-[#DCE5F0] bg-white/75 text-[#52647D] hover:-translate-y-px hover:border-[#AFCFF4] hover:text-[#087BEE]"
              }`}
              key={category}
              onClick={() => {
                setActiveCategory(category);
                setVisibleCount(PAGE_SIZE);
              }}
              type="button"
            >
              {category}
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="mb-4 min-h-5 text-sm text-[#64748B]">
        {filteredPosts.length > 0
          ? `${filteredPosts.length} ${filteredPosts.length === 1 ? "article" : "articles"}${hasActiveFilters ? " found" : ""}`
          : ""}
      </p>

      {visiblePosts.length ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {visiblePosts.map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </div>
          {visibleCount < filteredPosts.length && (
            <div className="mt-9 flex justify-center">
              <button
                className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full border border-[#C7DDF8] bg-white px-5 text-sm font-semibold text-[#087BEE] transition-[background-color,transform,border-color] hover:-translate-y-0.5 hover:border-[#087BEE] hover:bg-[#F6FAFF] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                type="button"
              >
                Load more articles
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          )}
        </>
      ) : hasActiveFilters ? (
        <BlogEmptyState
          description="Try a different title, topic, tag, or category. You can also clear your filters to return to the full archive."
          onClear={clearFilters}
          searchActive
          title={query.trim() ? `No articles match “${query.trim()}”.` : "No articles in this category yet."}
        />
      ) : (
        <BlogEmptyState
          description={
            posts.length
              ? "The featured story is the latest from our archive. Check back as the GlobalTech team publishes more insights."
              : "We haven’t published any articles yet. Check back soon for ideas and perspectives from the GlobalTech team."
          }
          title={posts.length ? "You’re all caught up." : "The insights archive is just getting started."}
        />
      )}
      </section>
    </>
  );
}
