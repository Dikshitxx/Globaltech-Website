import Image from "next/image";
import Link from "next/link";
import ArticleTableOfContents from "@/components/blog/article-table-of-contents";
import { ArrowIcon, BlogCard } from "@/components/blog/blog-card";
import ShareArticleButton from "@/components/blog/share-article-button";
import {
  formatBlogDate,
  getArticleHeadings,
  getPublishedBlogPosts,
  getReadingTime,
  getRelatedBlogPosts,
  type BlogContentBlock,
  type BlogInlineContent,
  type BlogPost,
} from "@/data/blog-posts";

function renderInline(content: BlogInlineContent[] | string, keyPrefix: string) {
  const parts = typeof content === "string" ? [content] : content;

  return parts.map((part, index) => {
    if (typeof part === "string") return part;

    const external = /^https?:\/\//i.test(part.href);
    return (
      <a
        className="font-medium text-[#087BEE] underline decoration-[#087BEE]/35 underline-offset-4 transition-colors hover:text-[#0564C7]"
        href={part.href}
        key={`${keyPrefix}-${index}`}
        rel={external ? "noreferrer noopener" : undefined}
        target={external ? "_blank" : undefined}
      >
        {part.label}
      </a>
    );
  });
}

function ArticleBlock({
  block,
  headingId,
  index,
}: {
  block: BlogContentBlock;
  headingId?: string;
  index: number;
}) {
  if (block.type === "paragraph") {
    return (
      <p className="mb-6 text-[1.0625rem] leading-[1.85] text-[#334155] sm:text-lg sm:leading-[1.9]">
        {renderInline(block.content, `paragraph-${index}`)}
      </p>
    );
  }

  if (block.type === "heading") {
    const className =
      block.level === 2
        ? "mb-4 mt-12 scroll-mt-28 text-[1.7rem] font-semibold leading-tight tracking-[-0.04em] text-[#111827] sm:mt-14 sm:text-3xl"
        : "mb-3 mt-9 scroll-mt-28 text-xl font-semibold leading-snug tracking-[-0.03em] text-[#111827] sm:text-2xl";

    return block.level === 2 ? (
      <h2 className={className} id={headingId}>
        {block.text}
      </h2>
    ) : (
      <h3 className={className} id={headingId}>
        {block.text}
      </h3>
    );
  }

  if (block.type === "list") {
    const ListTag = block.ordered ? "ol" : "ul";
    return (
      <ListTag
        className={`mb-7 grid gap-2.5 pl-6 text-[1.0625rem] leading-[1.8] text-[#334155] marker:text-[#1685E8] sm:text-lg ${block.ordered ? "list-decimal" : "list-disc"}`}
      >
        {block.items.map((item, itemIndex) => (
          <li key={`list-${index}-${itemIndex}`}>
            {renderInline(item, `list-${index}-${itemIndex}`)}
          </li>
        ))}
      </ListTag>
    );
  }

  if (block.type === "quote") {
    return (
      <figure className="my-9 rounded-r-2xl border-l-[3px] border-[#1685E8] bg-[#F2F8FE] px-5 py-5 sm:px-7 sm:py-6">
        <blockquote className="m-0 text-xl font-medium leading-relaxed tracking-[-0.02em] text-[#1E3A5F] sm:text-2xl">
          <p className="m-0">{block.text}</p>
        </blockquote>
        {block.attribution && (
          <figcaption className="mt-3 text-sm font-semibold text-[#64748B]">
            {block.attribution}
          </figcaption>
        )}
      </figure>
    );
  }

  if (block.type === "code") {
    return (
      <figure className="my-8 overflow-hidden rounded-2xl border border-[#243449] bg-[#0F172A] shadow-[0_10px_28px_rgba(15,23,42,0.12)]">
        {block.language && (
          <figcaption className="border-b border-white/10 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#A8C7EA]">
            {block.language}
          </figcaption>
        )}
        <pre className="m-0 overflow-x-auto p-4 text-[13px] leading-6 text-[#E2ECF8] sm:p-5 sm:text-sm">
          <code>{block.code}</code>
        </pre>
      </figure>
    );
  }

  if (block.type === "image") {
    return (
      <figure className="my-9">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-[#EAF3FF] sm:aspect-[16/9]">
          <Image
            alt={block.alt}
            className="object-cover"
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 760px, (min-width: 640px) 90vw, 100vw"
            src={block.src}
          />
        </div>
        {block.caption && (
          <figcaption className="mt-2.5 text-center text-xs leading-5 text-[#64748B] sm:text-sm">
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <div className="my-8 overflow-x-auto rounded-2xl border border-[#DCE5F0] bg-white">
      <table className="w-full min-w-[540px] border-collapse text-left text-sm">
        <thead className="bg-[#F2F8FE] text-[#334155]">
          <tr>
            {block.headers.map((header) => (
              <th className="border-b border-[#DCE5F0] px-4 py-3 font-semibold" key={header}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, rowIndex) => (
            <tr className="even:bg-[#F8FAFC]" key={`row-${index}-${rowIndex}`}>
              {row.map((cell, cellIndex) => (
                <td
                  className="border-b border-[#E8EEF5] px-4 py-3 leading-6 text-[#52647D] last:border-b-0"
                  key={`cell-${rowIndex}-${cellIndex}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AuthorDetails({ post }: { post: BlogPost }) {
  if (!post.author) return null;

  return (
    <div className="flex min-w-0 items-center gap-3">
      {post.author.image ? (
        <Image
          alt={post.author.imageAlt ?? post.author.name}
          className="h-11 w-11 rounded-full object-cover"
          height={44}
          loading="lazy"
          src={post.author.image}
          width={44}
        />
      ) : (
        <span
          aria-hidden="true"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EAF3FF] text-sm font-bold text-[#087BEE]"
        >
          {post.author.name
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")}
        </span>
      )}
      <span className="grid min-w-0 gap-0.5">
        <span className="truncate text-sm font-semibold text-[#334155]">
          {post.author.name}
        </span>
        {post.author.role && (
          <span className="truncate text-xs text-[#64748B]">{post.author.role}</span>
        )}
      </span>
    </div>
  );
}

export default function BlogArticle({ post }: { post: BlogPost }) {
  const headings = getArticleHeadings(post);
  const headingByIndex = new Map(headings.map((heading) => [heading.blockIndex, heading]));
  const publishedPosts = getPublishedBlogPosts();
  const currentIndex = publishedPosts.findIndex((candidate) => candidate.slug === post.slug);
  const newerPost = currentIndex > 0 ? publishedPosts[currentIndex - 1] : undefined;
  const olderPost = publishedPosts[currentIndex + 1];
  const relatedPosts = getRelatedBlogPosts(post);

  return (
    <>
      <main className="min-w-0 flex-1">
        <article>
          <header className="mx-auto max-w-[960px] px-5 pb-8 pt-12 sm:px-8 sm:pb-10 sm:pt-16 lg:px-10 lg:pt-20">
            <Link
              className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#087BEE] transition-colors hover:text-[#0564C7] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] lg:min-h-10"
              href="/blogs"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4 rotate-180 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]"
                viewBox="0 0 16 16"
              >
                <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
              </svg>
              All insights
            </Link>
            <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
              <Link
                className="inline-flex min-h-11 items-center rounded-full bg-[#EEF5FF] px-3 py-1.5 text-xs font-semibold text-[#087BEE] transition-colors hover:bg-[#DCEBFF] lg:min-h-0"
                href="/blogs"
              >
                {post.category}
              </Link>
              {post.demo && (
                <span className="rounded-full border border-[#DCE5F0] px-3 py-1.5 text-xs font-semibold text-[#64748B]">
                  Demo article
                </span>
              )}
              <span className="text-[#CBD5E1]" aria-hidden="true">
                ·
              </span>
              <time className="text-[#64748B]" dateTime={post.publishedAt}>
                {formatBlogDate(post.publishedAt)}
              </time>
              <span className="text-[#CBD5E1]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#64748B]">{getReadingTime(post)} min read</span>
            </div>
            <h1 className="mb-5 text-[clamp(2.3rem,6vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.06em] text-[#111827]">
              {post.title}
            </h1>
            <p className="mb-7 max-w-3xl text-lg leading-8 text-[#64748B] sm:text-xl sm:leading-9">
              {post.excerpt}
            </p>
            <div className="flex flex-col gap-4 border-t border-[#E1E8EF] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <AuthorDetails post={post} />
                {post.updatedAt && post.updatedAt !== post.publishedAt && (
                  <p className="m-0 text-xs text-[#64748B]">
                    Updated <time dateTime={post.updatedAt}>{formatBlogDate(post.updatedAt)}</time>
                  </p>
                )}
              </div>
              <ShareArticleButton title={post.title} />
            </div>
          </header>

          <figure className="mx-auto mb-10 max-w-[1240px] px-5 sm:mb-14 sm:px-8 lg:px-10">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-[#EAF3FF] sm:aspect-[16/8.2] sm:rounded-[28px]">
              <Image
                alt={post.cover.alt}
                className="object-cover"
                fill
                preload
                sizes="(min-width: 1240px) 1160px, (min-width: 640px) calc(100vw - 64px), calc(100vw - 40px)"
                src={post.cover.src}
              />
            </div>
          </figure>

          <div className="mx-auto grid max-w-[1120px] gap-10 px-5 pb-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-14 lg:px-10 lg:pb-16">
            <div className="min-w-0">
              {headings.length >= 3 && (
                <div className="mb-9 lg:hidden">
                  <ArticleTableOfContents headings={headings} />
                </div>
              )}
              <div className="min-w-0">
                {post.content.map((block, index) => (
                  <ArticleBlock
                    block={block}
                    headingId={headingByIndex.get(index)?.id}
                    index={index}
                    key={`${block.type}-${index}`}
                  />
                ))}
              </div>
              {post.tags.length > 0 && (
                <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-[#E1E8EF] pt-5">
                  <span className="mr-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#64748B]">
                    Topics
                  </span>
                  {post.tags.map((tag) => (
                    <span
                      className="rounded-full border border-[#DCE5F0] bg-white px-3 py-1.5 text-xs font-medium text-[#52647D]"
                      key={tag}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {post.author && (
                <aside className="mt-10 flex items-start gap-4 rounded-[20px] border border-[#DCE7F3] bg-white/80 p-5 sm:p-6">
                  <AuthorDetails post={post} />
                  {post.author.role && (
                    <p className="m-0 hidden text-sm leading-6 text-[#64748B] sm:block">
                      {post.author.role}
                    </p>
                  )}
                </aside>
              )}
            </div>
            {headings.length >= 3 && (
              <aside className="hidden lg:block">
                <div className="sticky top-28">
                  <ArticleTableOfContents headings={headings} />
                </div>
              </aside>
            )}
          </div>
        </article>

        {(newerPost || olderPost) && (
          <nav
            aria-label="Article navigation"
            className="mx-auto grid max-w-[1120px] gap-3 px-5 pb-14 sm:grid-cols-2 sm:px-8 lg:px-10"
          >
            {newerPost ? (
              <Link
                className="group rounded-[18px] border border-[#DCE7F3] bg-white/80 p-5 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-[#C7DDF8] hover:shadow-[0_10px_28px_rgba(15,39,70,0.06)]"
                href={`/blogs/${newerPost.slug}`}
              >
                <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.1em] text-[#64748B]">
                  Newer article
                </span>
                <span className="block font-semibold leading-snug text-[#111827] transition-colors group-hover:text-[#087BEE]">
                  {newerPost.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {olderPost && (
              <Link
                className="group rounded-[18px] border border-[#DCE7F3] bg-white/80 p-5 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-[#C7DDF8] hover:shadow-[0_10px_28px_rgba(15,39,70,0.06)] sm:text-right"
                href={`/blogs/${olderPost.slug}`}
              >
                <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.1em] text-[#64748B]">
                  Older article
                </span>
                <span className="block font-semibold leading-snug text-[#111827] transition-colors group-hover:text-[#087BEE]">
                  {olderPost.title}
                </span>
              </Link>
            )}
          </nav>
        )}

        {relatedPosts.length > 0 && (
          <section
            aria-labelledby="related-insights-heading"
            className="border-t border-[#E1E8EF] bg-white/45"
          >
            <div className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
              <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#1685E8]">
                    Keep exploring
                  </p>
                  <h2
                    className="m-0 text-2xl font-semibold tracking-[-0.04em] text-[#111827] sm:text-3xl"
                    id="related-insights-heading"
                  >
                    Related articles
                  </h2>
                </div>
                <Link
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#087BEE] transition-colors hover:text-[#0564C7] lg:min-h-10"
                  href="/blogs"
                >
                  All insights
                  <ArrowIcon />
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {relatedPosts.map((relatedPost) => (
                  <BlogCard key={relatedPost.slug} post={relatedPost} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
