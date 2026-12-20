import type { Metadata } from "next";
import Footer from "@/components/layout/footer";
import { FaqPageExperience } from "@/components/sections/faq/faq-experience";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | GlobalTech",
  description:
    "Find answers about GlobalTech, its technology services, software development, pricing and support.",
};

export default function FaqPage() {
  return (
    <>
      <FaqPageExperience />
      <Footer />
    </>
  );
}
