import { ImageResponse } from "next/og";
import { BlogSocialImage } from "@/components/blog/blog-social-image";
import { getPublicBlogPostBySlug } from "@/lib/blog-posts";

export const alt = "GlobalTech article";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublicBlogPostBySlug(slug);

  return new ImageResponse(
    <BlogSocialImage
      label={post?.category ?? "Insights"}
      title={post?.title ?? "Insights & Perspectives"}
    />,
    size,
  );
}
