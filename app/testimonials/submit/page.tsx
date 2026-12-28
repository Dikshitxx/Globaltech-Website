import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/layout/footer";
import TestimonialSubmissionForm from "@/components/testimonials/TestimonialSubmissionForm";
import { getTestimonialSecuritySetting } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Share your experience | GlobalTech",
  description: "Share your experience working with GlobalTech.",
};

export default async function TestimonialSubmissionPage({ searchParams }: PageProps<"/testimonials/submit">) {
  const [params, setting] = await Promise.all([searchParams, getTestimonialSecuritySetting()]);
  const requestedOrigin = typeof params.origin === "string"
    ? params.origin
    : typeof params.originTag === "string"
      ? params.originTag
      : "";
  const originTag = requestedOrigin.length <= 191 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requestedOrigin) ? requestedOrigin : "";
  return (
    <>
      <main className="min-w-0 flex-1 bg-[#F8FBFF] px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-[760px]">
          <Link className="text-sm font-semibold text-[#087BEE] no-underline hover:underline" href="/testimonials">Back to testimonials</Link>
          <h1 className="mb-3 mt-5 text-3xl font-bold tracking-[-0.04em] text-[#111827] sm:text-4xl">Share your experience</h1>
          <p className="mb-8 mt-0 leading-7 text-[#52647D]">Tell us about working with GlobalTech. Your testimonial will be reviewed before it appears on the website.</p>
          <TestimonialSubmissionForm
            originTag={originTag}
            captcha={setting.captchaEnabled ? { enabled: true, version: setting.recaptchaVersion, siteKey: setting.recaptchaSiteKey } : { enabled: false, version: setting.recaptchaVersion, siteKey: "" }}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
