import { ImageResponse } from "next/og";
import { BlogSocialImage } from "@/components/blog/blog-social-image";

export const alt = "GlobalTech Insights & Perspectives";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <BlogSocialImage title="Insights & Perspectives" label="Insights" />,
    size,
  );
}
