import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { prisma } from "@/lib/prisma";
import AccessDenied from "@/components/admin/AccessDenied";
import { PostForm } from "@/components/admin/ContentAdmin";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "New blog post" };
export const dynamic = "force-dynamic";

export default async function NewPost() {
  const { access, allowed } = await pageGate(["blog.view", "blog.create"]);
  if (!allowed) return <AccessDenied inactive={!access.active} what="writing blog posts" />;
  const categories = await prisma.blogCategory.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }], select: { id: true, name: true } });
  return (
    <>
      <Back href="/admin/blog">Back to blog</Back>
      <Heading eyebrow="Content / blog" title="New post" description="Write the post, choose a category and tags, and set how it appears in search results. Save as a draft until it's ready." />
      <PostForm
        initial={{ title: "", slug: "", excerpt: "", content: "", featuredImage: "", featuredImageAlt: "", featured: false, published: false, publishedAt: null, categoryId: null, tags: [], metaTitle: "", metaDescription: "", metaKeywords: "", ogImage: "" }}
        categories={categories}
        canSave
        canPublish={can(access, "blog.publish")}
      />
    </>
  );
}
