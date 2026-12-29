import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { idSchema } from "@/lib/admin/policies";
import { prisma } from "@/lib/prisma";
import AccessDenied from "@/components/admin/AccessDenied";
import { PostForm } from "@/components/admin/ContentAdmin";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Edit blog post" };
export const dynamic = "force-dynamic";

export default async function EditPost({ params }) {
  const { id: raw } = await params;
  if (!idSchema.safeParse(Number(raw)).success) notFound();
  const { access, allowed } = await pageGate("blog.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="the blog" />;
  const [post, categories] = await Promise.all([
    prisma.blogPost.findUnique({ where: { id: Number(raw) }, include: { tags: { select: { name: true }, orderBy: { name: "asc" } } } }),
    prisma.blogCategory.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
  ]);
  if (!post) notFound();
  return (
    <>
      <Back href="/admin/blog">Back to blog</Back>
      <Heading eyebrow={`Content / blog / ${post.slug}`} title={post.title} description={post.published ? "This post is published. Changes go live when you save." : "This post is a draft and hidden from the website."} />
      <PostForm
        id={post.id}
        initial={{
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt || "",
          content: post.content,
          featuredImage: post.featuredImage || "",
          featuredImageAlt: post.featuredImageAlt || "",
          featured: post.featured,
          published: post.published,
          publishedAt: post.publishedAt?.toISOString() ?? null,
          categoryId: post.categoryId,
          tags: post.tags.map((t) => t.name),
          metaTitle: post.metaTitle || "",
          metaDescription: post.metaDescription || "",
          metaKeywords: post.metaKeywords || "",
          ogImage: post.ogImage || "",
        }}
        categories={categories}
        canSave={can(access, "blog.edit")}
        canPublish={can(access, "blog.publish")}
      />
    </>
  );
}
