import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import Navbar from "@/components/layout/navbar";
import BlobBackdrop from "@/components/ui/blob-backdrop";
import { getPublishedServiceMenu } from "@/lib/services";
import { getPublishedProductMenu } from "@/lib/products";
import { getApplicationBaseUrl } from "@/lib/globaltech-email";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const applicationBaseUrl = getApplicationBaseUrl();

export const metadata: Metadata = {
  ...(applicationBaseUrl ? { metadataBase: new URL(applicationBaseUrl) } : {}),
  title: "GlobalTech Solutions | Technology Made Simple",
  description:
    "Friendly IT consulting, cloud solutions, and managed support for growing businesses.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [serviceEntries, productEntries] = await Promise.all([
    getPublishedServiceMenu(),
    getPublishedProductMenu(),
  ]);
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased motion-reduce:scroll-auto`}
    >
      <body className="relative isolate min-h-full flex flex-col overflow-x-clip" id="top">
        <BlobBackdrop />
        <Suspense fallback={<div aria-hidden="true" className="min-h-16 lg:min-h-[88px]" />}>
          <Navbar serviceEntries={serviceEntries} productEntries={productEntries} />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
