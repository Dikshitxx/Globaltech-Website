import { notFound } from "next/navigation";
import { pageGate } from "@/lib/admin/access";
import { can } from "@/lib/admin/permissions";
import { idSchema } from "@/lib/admin/policies";
import { pageHref } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import AccessDenied from "@/components/admin/AccessDenied";
import { PageForm } from "@/components/admin/ContentAdmin";
import { Back, Heading } from "@/components/admin/Panel";

export const metadata = { title: "Edit page" };
export const dynamic = "force-dynamic";

export default async function EditPage({ params }) {
  const { id: raw } = await params;
  if (!idSchema.safeParse(Number(raw)).success) notFound();
  const { access, allowed } = await pageGate("pages.view");
  if (!allowed) return <AccessDenied inactive={!access.active} what="website pages" />;
  const page = await prisma.contentPage.findUnique({ where: { id: Number(raw) } });
  if (!page) notFound();
  const system = page.kind !== "CUSTOM";
  return (
    <>
      <Back href="/admin/pages">Back to pages</Back>
      <Heading
        eyebrow={`Content / pages / ${pageHref(page)}`}
        title={page.title}
        description={
          system
            ? "A built-in page. Edit its title, introduction, footer visibility and SEO; its address and main content are fixed."
            : "Edit the page content, its address, where it appears and how it shows in search results."
        }
      />
      <PageForm
        id={page.id}
        kind={page.kind}
        initial={{
          title: page.title,
          slug: page.slug,
          content: page.content || "",
          published: page.published,
          showInFooter: page.showInFooter,
          position: page.position,
          metaTitle: page.metaTitle || "",
          metaDescription: page.metaDescription || "",
          metaKeywords: page.metaKeywords || "",
          ogImage: page.ogImage || "",
        }}
        canSave={can(access, "pages.edit")}
        canPublish={can(access, "pages.publish")}
      />
    </>
  );
}
