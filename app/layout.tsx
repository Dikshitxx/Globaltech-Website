import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import Navbar from "@/components/layout/navbar";
import BlobBackdrop from "@/components/ui/blob-backdrop";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://globaltech.com.np",
  ),
  title: "GlobalTech Solutions | Technology Made Simple",
  description:
    "Friendly IT consulting, cloud solutions, and managed support for growing businesses.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth antialiased motion-reduce:scroll-auto`}
    >
      <body className="relative isolate min-h-full flex flex-col overflow-x-clip" id="top">
        <BlobBackdrop />
        <Suspense fallback={<div aria-hidden="true" className="min-h-16 lg:min-h-[88px]" />}>
          <Navbar />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
