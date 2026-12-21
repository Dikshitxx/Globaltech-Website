import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/data/blog-posts";
import { formatBlogDate, getReadingTime } from "@/data/blog-posts";

export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="editorial-reveal group flex min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#E1E8EF] bg-white shadow-[0_8px_30px_rgba(17,24,39,0.045)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#C7DDF8] hover:shadow-[0_18px_42px_rgba(22,133,232,0.12)] motion-reduce:transition-none">
      <Link
        aria-label={`Read ${post.title}`}
        className="relative block aspect-[16/10] overflow-hidden bg-[#EAF3FF] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#087BEE]"
        href={`/blogs/${post.slug}`}
      >
        <Image
          alt={post.cover.alt}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] motion-reduce:transition-none"
          fill
          loading="lazy"
          sizes="(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 92vw"
          src={post.cover.src}
        />
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#64748B]">
          <span className="rounded-full bg-[#EEF5FF] px-2.5 py-1 text-[#087BEE]">
            {post.category}
          </span>
          {post.demo && (
            <span className="rounded-full border border-[#E1E8EF] px-2.5 py-1 text-[#64748B]">
              Demo
            </span>
          )}
          <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
        </div>
        <h3 className="mb-2 text-xl font-semibold leading-snug tracking-[-0.025em] text-[#111827] sm:text-[1.35rem]">
          <Link
            className="decoration-[#087BEE]/30 underline-offset-4 transition-colors hover:text-[#087BEE] hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE]"
            href={`/blogs/${post.slug}`}
          >
            {post.title}
          </Link>
        </h3>
        <p className="mb-5 line-clamp-3 text-sm leading-6 text-[#64748B] sm:text-[15px]">
          {post.excerpt}
        </p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-[#E8EEF5] pt-4">
          <div className="min-w-0">
            {post.author && (
              <p className="mb-1 truncate text-sm font-semibold text-[#334155]">
                {post.author.name}
              </p>
            )}
            <p className="m-0 text-xs text-[#64748B]">
              {getReadingTime(post)} min read
            </p>
          </div>
          <Link
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#087BEE] transition-colors hover:text-[#0564C7] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] lg:min-h-10"
            href={`/blogs/${post.slug}`}
          >
            Read article
            <ArrowIcon />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function FeaturedBlogArticle({ post }: { post: BlogPost }) {
  return (
    <article className="editorial-reveal group grid overflow-hidden rounded-[26px] border border-[#DCE7F3] bg-white shadow-[0_14px_44px_rgba(15,39,70,0.08)] lg:grid-cols-[1.08fr_0.92fr]">
      <Link
        aria-label={`Read ${post.title}`}
        className="relative block min-h-[260px] overflow-hidden bg-[#EAF3FF] sm:min-h-[340px] lg:min-h-[430px]"
        href={`/blogs/${post.slug}`}
      >
        <Image
          alt={post.cover.alt}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
          fill
          fetchPriority="high"
          loading="eager"
          sizes="(min-width: 1024px) 56vw, 100vw"
          src={post.cover.src}
        />
      </Link>
      <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-10 xl:p-12">
        <p className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#64748B]">
          <span className="rounded-full bg-[#EEF5FF] px-3 py-1.5 text-[#087BEE]">
            {post.category}
          </span>
          {post.demo && (
            <span className="rounded-full border border-[#E1E8EF] px-3 py-1.5 normal-case tracking-normal text-[#64748B]">
              Demo article
            </span>
          )}
          <time className="normal-case tracking-normal" dateTime={post.publishedAt}>
            {formatBlogDate(post.publishedAt)}
          </time>
        </p>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">
          Featured insight{post.demo ? " · Demo" : ""}
        </p>
        <h2
          className="mb-4 text-[clamp(1.75rem,3vw,2.8rem)] font-semibold leading-[1.08] tracking-[-0.045em] text-[#111827]"
          id="featured-insight-heading"
        >
          <Link
            className="inline-flex min-h-11 items-center transition-colors hover:text-[#087BEE] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] lg:min-h-0 lg:inline"
            href={`/blogs/${post.slug}`}
          >
            {post.title}
          </Link>
        </h2>
        <p className="mb-7 max-w-xl text-base leading-7 text-[#64748B]">
          {post.excerpt}
        </p>
        <div className="mb-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-[#52647D]">
          {post.author && (
            <span className="font-semibold text-[#334155]">By {post.author.name}</span>
          )}
          <span>{getReadingTime(post)} min read</span>
        </div>
        <Link
          className="inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-[#087BEE] px-5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(8,123,238,0.18)] transition-[background-color,transform,box-shadow] hover:-translate-y-0.5 hover:bg-[#0564C7] hover:shadow-[0_14px_30px_rgba(8,123,238,0.24)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#087BEE] motion-reduce:transition-none"
          href={`/blogs/${post.slug}`}
        >
          Read featured article
          <ArrowIcon />
        </Link>
      </div>
    </article>
  );
}

export function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]"
      viewBox="0 0 16 16"
    >
      <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
    </svg>
  );
}
