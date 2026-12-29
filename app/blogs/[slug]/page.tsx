import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import BlogArticle from "@/components/blog/blog-article";
import Footer from "@/components/layout/footer";
import { getPublicBlogNeighbors, getPublicBlogPostBySlug, getRelatedPublicBlogPosts } from "@/lib/blog-posts";
import { getApplicationBaseUrl } from "@/lib/globaltech-email";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/blogs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicBlogPostBySlug(slug);

  if (!post) notFound();

  const url = `/blogs/${post.slug}`;
  const publishedTime = new Date(post.publishedAt).toISOString();
  const modifiedTime = post.updatedAt ? new Date(post.updatedAt).toISOString() : publishedTime;
  const title = post.metaTitle || post.title;
  const description = post.metaDescription || post.excerpt;

  return {
    title: `${title} | GlobalTech`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: "article",
      url,
      publishedTime,
      modifiedTime,
      authors: post.author ? [post.author.name] : undefined,
      section: post.category,
      tags: post.tags,
      images: [post.ogImage || post.cover.src],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [post.ogImage || post.cover.src],
    },
  };
}

function ArticleLoadingState() {
  return (
    <main
      aria-label="Loading article"
      className="mx-auto w-full max-w-[960px] flex-1 animate-pulse px-5 pb-16 pt-16 sm:px-8 lg:px-10"
    >
      <div className="mb-8 h-5 w-28 rounded bg-[#E1E8EF]" />
      <div className="mb-5 h-5 w-40 rounded bg-[#E1E8EF]" />
      <div className="mb-3 h-12 max-w-3xl rounded bg-[#E1E8EF] sm:h-16" />
      <div className="mb-10 h-6 max-w-2xl rounded bg-[#E1E8EF]" />
      <div className="aspect-[16/8] rounded-[24px] bg-[#E1E8EF]" />
      <div className="mx-auto mt-12 grid max-w-3xl gap-3">
        <div className="h-5 rounded bg-[#E1E8EF]" />
        <div className="h-5 rounded bg-[#E1E8EF]" />
        <div className="h-5 w-4/5 rounded bg-[#E1E8EF]" />
      </div>
    </main>
  );
}

async function ArticlePageContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPublicBlogPostBySlug(slug);

  if (!post) notFound();

  const [neighbors, relatedPosts] = await Promise.all([
    getPublicBlogNeighbors(post),
    getRelatedPublicBlogPosts(post),
  ]);

  const siteOrigin = getApplicationBaseUrl();
  const articleUrl = siteOrigin ? new URL(`/blogs/${post.slug}`, siteOrigin).toString() : null;
  const schema = siteOrigin && articleUrl ? {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: new URL(post.cover.src, siteOrigin).toString(),
    url: articleUrl,
    mainEntityOfPage: articleUrl,
    datePublished: new Date(post.publishedAt).toISOString(),
    dateModified: new Date(post.updatedAt ?? post.publishedAt).toISOString(),
    articleSection: post.category,
    keywords: post.tags,
    author: post.author
      ? {
          "@type": "Person",
          name: post.author.name,
          ...(post.author.image ? { image: post.author.image } : {}),
        }
      : undefined,
    publisher: {
      "@type": "Organization",
      name: "GlobalTech",
    },
  } : null;

  return (
    <>
      <BlogArticle post={post} {...neighbors} relatedPosts={relatedPosts} />
      {schema && <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
        type="application/ld+json"
      />}
    </>
  );
}

export default function BlogArticlePage({ params }: PageProps<"/blogs/[slug]">) {
  return (
    <>
      <Suspense fallback={<ArticleLoadingState />}>
        <ArticlePageContent params={params} />
      </Suspense>
      <Footer />
    </>
  );
}
