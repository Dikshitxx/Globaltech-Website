import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { prisma } from "@/lib/prisma";
import AccessDenied from "@/components/admin/AccessDenied";
import { TaxonomyManager } from "@/components/admin/ContentAdmin";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Blog categories & tags" };
export const dynamic = "force-dynamic";

export default async function BlogTaxonomy() {
  const { access, allowed } = await pageGate("blog.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="the blog" />;
  const [categories, tags] = await Promise.all([
    prisma.blogCategory.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }], include: { _count: { select: { posts: true } } } }),
    prisma.blogTag.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { posts: true } } } }),
  ]);
  const canEdit = can(access, "blog.taxonomy");
  return (
    <>
      <Back href="/admin/blog">Back to blog</Back>
      <Heading eyebrow="Content / blog" title="Categories & tags" description="Group posts by category and tag. Each has its own page on the blog, such as /blog/category/news." />
      <div className="ops-taxonomy">
        <TaxonomyManager kind="categories" rows={JSON.parse(JSON.stringify(categories))} canEdit={canEdit} />
        <TaxonomyManager kind="tags" rows={JSON.parse(JSON.stringify(tags))} canEdit={canEdit} />
      </div>
    </>
  );
}
