import type { Metadata } from "next";
import Footer from "@/components/layout/footer";
import { TestimonialsPageExperience } from "@/components/sections/testimonials/testimonials-experience";
import { getActiveClients, getActiveTestimonials } from "@/lib/clients";

export const metadata: Metadata = {
  title: "Client Testimonials | GlobalTech Solutions",
  description:
    "See how GlobalTech partners with organisations to make technology work for their teams.",
};

export default async function TestimonialsPage() {
  const [reviews, trustClients] = await Promise.all([
    getActiveTestimonials(),
    getActiveClients(),
  ]);
  return (
    <>
      <TestimonialsPageExperience
        reviews={reviews}
        sample={reviews.some((review) => review.sample)}
        trustClients={trustClients}
      />
      <Footer />
    </>
  );
}
