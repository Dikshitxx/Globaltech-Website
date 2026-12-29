import Image from "next/image";
import Link from "next/link";
import ArticleTableOfContents from "@/components/blog/article-table-of-contents";
import { ArrowIcon, BlogCard } from "@/components/blog/blog-card";
import ShareArticleButton from "@/components/blog/share-article-button";
import { formatBlogDate, getArticleHeadings, getReadingTime, type BlogPost } from "@/lib/blog-posts.shared";

function AuthorDetails({ post }: { post: BlogPost }) {
  if (!post.author) return null;
  return (
    <div className="flex min-w-0 items-center gap-3">
      {post.author.image ? (
        <Image alt={post.author.imageAlt ?? post.author.name} className="h-11 w-11 rounded-full object-cover" height={44} loading="lazy" src={post.author.image} width={44} />
      ) : (
        <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EAF3FF] text-sm font-bold text-[#087BEE]">
          {post.author.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("")}
        </span>
      )}
      <span className="truncate text-sm font-semibold text-[#334155]">{post.author.name}</span>
    </div>
  );
}

export default function BlogArticle({
  post,
  newerPost,
  olderPost,
  relatedPosts,
}: {
  post: BlogPost;
  newerPost?: BlogPost;
  olderPost?: BlogPost;
  relatedPosts: BlogPost[];
}) {
  const headings = getArticleHeadings(post.content);
  return (
    <main className="min-w-0 flex-1">
      <article>
        <header className="mx-auto max-w-[960px] px-5 pb-8 pt-12 sm:px-8 sm:pb-10 sm:pt-16 lg:px-10 lg:pt-20">
          <Link className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#087BEE] transition-colors hover:text-[#0564C7] focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] lg:min-h-10" href="/blogs">
            <svg aria-hidden="true" className="h-4 w-4 rotate-180 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8]" viewBox="0 0 16 16"><path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" /></svg>
            All insights
          </Link>
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            <Link className="inline-flex min-h-11 items-center rounded-full bg-[#EEF5FF] px-3 py-1.5 text-xs font-semibold text-[#087BEE] transition-colors hover:bg-[#DCEBFF] lg:min-h-0" href="/blogs">{post.category}</Link>
            <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
            <time className="text-[#64748B]" dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
            <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
            <span className="text-[#64748B]">{getReadingTime(post)} min read</span>
          </div>
          <h1 className="mb-5 text-[clamp(2.3rem,6vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.06em] text-[#111827]">{post.title}</h1>
          <p className="mb-7 max-w-3xl text-lg leading-8 text-[#64748B] sm:text-xl sm:leading-9">{post.excerpt}</p>
          <div className="flex flex-col gap-4 border-t border-[#E1E8EF] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <AuthorDetails post={post} />
              {post.updatedAt && post.updatedAt !== post.publishedAt && <p className="m-0 text-xs text-[#64748B]">Updated <time dateTime={post.updatedAt}>{formatBlogDate(post.updatedAt)}</time></p>}
            </div>
            <ShareArticleButton title={post.title} />
          </div>
        </header>

        <figure className="mx-auto mb-10 max-w-[1240px] px-5 sm:mb-14 sm:px-8 lg:px-10">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-[#EAF3FF] sm:aspect-[16/8.2] sm:rounded-[28px]">
            <Image alt={post.cover.alt} className="object-cover" fill preload sizes="(min-width: 1240px) 1160px, (min-width: 640px) calc(100vw - 64px), calc(100vw - 40px)" src={post.cover.src} />
          </div>
        </figure>

        <div className="mx-auto grid max-w-[1120px] gap-10 px-5 pb-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-14 lg:px-10 lg:pb-16">
          <div className="min-w-0">
            {headings.length >= 3 && <div className="mb-9 lg:hidden"><ArticleTableOfContents headings={headings} /></div>}
            <div
              className="min-w-0 text-[1.0625rem] leading-[1.85] text-[#334155] sm:text-lg sm:leading-[1.9] [&_a]:font-medium [&_a]:text-[#087BEE] [&_a]:underline [&_a]:decoration-[#087BEE]/35 [&_a]:underline-offset-4 [&_blockquote]:my-8 [&_blockquote]:border-l-[3px] [&_blockquote]:border-[#1685E8] [&_blockquote]:bg-[#F2F8FE] [&_blockquote]:px-5 [&_blockquote]:py-4 [&_h2]:mb-4 [&_h2]:mt-12 [&_h2]:scroll-mt-28 [&_h2]:text-[1.7rem] [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:tracking-[-0.04em] [&_h2]:text-[#111827] [&_h3]:mb-3 [&_h3]:mt-9 [&_h3]:scroll-mt-28 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:leading-snug [&_h3]:text-[#111827] [&_img]:mx-auto [&_img]:my-8 [&_img]:h-auto [&_img]:max-h-[680px] [&_img]:rounded-[20px] [&_img]:object-contain [&_li]:my-1 [&_ol]:mb-7 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-6 [&_pre]:my-8 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-[#0F172A] [&_pre]:p-4 [&_pre]:text-sm [&_pre]:text-[#E2ECF8] [&_strong]:font-semibold [&_table]:my-8 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-[#DCE5F0] [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-[#DCE5F0] [&_th]:bg-[#F2F8FE] [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_ul]:mb-7 [&_ul]:list-disc [&_ul]:pl-6"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
            {post.tags.length > 0 && <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-[#E1E8EF] pt-5"><span className="mr-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#64748B]">Topics</span>{post.tags.map((tag) => <span className="rounded-full border border-[#DCE5F0] bg-white px-3 py-1.5 text-xs font-medium text-[#52647D]" key={tag}>{tag}</span>)}</div>}
            {post.author && <aside className="mt-10 rounded-[20px] border border-[#DCE7F3] bg-white/80 p-5 sm:p-6"><AuthorDetails post={post} /></aside>}
          </div>
          {headings.length >= 3 && <aside className="hidden lg:block"><div className="sticky top-28"><ArticleTableOfContents headings={headings} /></div></aside>}
        </div>
      </article>

      {(newerPost || olderPost) && <nav aria-label="Article navigation" className="mx-auto grid max-w-[1120px] gap-3 px-5 pb-14 sm:grid-cols-2 sm:px-8 lg:px-10">
        {newerPost ? <Link className="group rounded-[18px] border border-[#DCE7F3] bg-white/80 p-5 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-[#C7DDF8] hover:shadow-[0_10px_28px_rgba(15,39,70,0.06)]" href={`/blogs/${newerPost.slug}`}><span className="mb-2 block text-xs font-semibold uppercase tracking-[0.1em] text-[#64748B]">Newer article</span><span className="block font-semibold leading-snug text-[#111827] transition-colors group-hover:text-[#087BEE]">{newerPost.title}</span></Link> : <span />}
        {olderPost && <Link className="group rounded-[18px] border border-[#DCE7F3] bg-white/80 p-5 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-[#C7DDF8] hover:shadow-[0_10px_28px_rgba(15,39,70,0.06)] sm:text-right" href={`/blogs/${olderPost.slug}`}><span className="mb-2 block text-xs font-semibold uppercase tracking-[0.1em] text-[#64748B]">Older article</span><span className="block font-semibold leading-snug text-[#111827] transition-colors group-hover:text-[#087BEE]">{olderPost.title}</span></Link>}
      </nav>}

      {relatedPosts.length > 0 && <section aria-labelledby="related-insights-heading" className="border-t border-[#E1E8EF] bg-white/45"><div className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10"><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#1685E8]">Keep exploring</p><h2 className="m-0 text-2xl font-semibold tracking-[-0.04em] text-[#111827] sm:text-3xl" id="related-insights-heading">Related articles</h2></div><Link className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#087BEE] transition-colors hover:text-[#0564C7]" href="/blogs">All insights <ArrowIcon /></Link></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">{relatedPosts.map((relatedPost) => <BlogCard key={relatedPost.slug} post={relatedPost} />)}</div></div></section>}
    </main>
  );
}
