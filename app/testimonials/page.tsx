import type { Metadata } from "next";
import Footer from "@/components/layout/footer";
import { TestimonialsPageExperience } from "@/components/sections/testimonials/testimonials-experience";

export const metadata: Metadata = {
  title: "Client Testimonials | GlobalTech Solutions",
  description:
    "See how GlobalTech partners with organisations to make technology work for their teams.",
};

export default function TestimonialsPage() {
  return (
    <>
      <TestimonialsPageExperience />
      <Footer />
    </>
  );
}
