export type ClientReview = {
  id: string;
  quote: string;
  clientName?: string;
  position?: string;
  company?: string;
  avatarUrl?: string;
  portrait?: string;
  companyLogo?: string;
};

export type HomeTestimonial = {
  id: string;
  clientType?: string;
  city?: string;
  lat?: number;
  lng?: number;
  quote: string;
  shortQuote: string;
  name: string;
  role: string;
  organisation: string;
  avatarUrl?: string;
  sample: boolean;
};

// Temporary sample entries for the testimonials layout. Replace these with
// approved client feedback before treating this content as real testimonials.
export const areClientReviewsSample = true;

export const clientReviews: ClientReview[] = [
  {
    id: "sample-review-01",
    quote:
      "The move to a new business system felt clear from planning through rollout. The team kept our people informed and confident at every step.",
    clientName: "Demo Client 01",
    position: "Operations Director",
    company: "Sample Organisation 01",
  },
  {
    id: "sample-review-02",
    quote:
      "Support feels like a real partnership. When a challenge comes up, we get practical advice and a team that stays with us until it is resolved.",
    clientName: "Demo Client 02",
    position: "Managing Director",
    company: "Sample Organisation 02",
  },
  {
    id: "sample-review-03",
    quote:
      "Our team now has a simpler way to keep everyday work organised and make decisions with confidence.",
    clientName: "Demo Client 03",
    position: "Finance Lead",
    company: "Sample Organisation 03",
  },
  {
    id: "sample-review-04",
    quote:
      "We value the thoughtful guidance as much as the technical work. Each stage is explained clearly and shaped around how our business works.",
    clientName: "Demo Client 04",
    position: "Business Manager",
    company: "Sample Organisation 04",
  },
  {
    id: "sample-review-05",
    quote:
      "From the first conversation to handover, the experience has been responsive, practical and well organised.",
    clientName: "Demo Client 05",
    position: "Project Lead",
    company: "Sample Organisation 05",
  },
  {
    id: "sample-review-06",
    quote:
      "The tools we rely on now work together in a way that feels straightforward for our whole team.",
    clientName: "Demo Client 06",
    position: "IT Manager",
    company: "Sample Organisation 06",
  },
];

const homeTestimonialLocations = [
  { clientType: "Bank", city: "Kathmandu", lat: 27.7172, lng: 85.324 },
  { clientType: "Healthcare", city: "Lalitpur", lat: 27.6588, lng: 85.3247 },
  { clientType: "Finance", city: "Pokhara", lat: 28.2096, lng: 83.9856 },
  { clientType: "Business", city: "Biratnagar", lat: 26.4525, lng: 87.2718 },
  { clientType: "Retail", city: "Butwal", lat: 27.7006, lng: 83.4484 },
  { clientType: "Technology", city: "Dharan", lat: 26.8125, lng: 87.2837 },
];

// Sample home slider entries retain the existing copy and authors while adding
// Nepal locations for the canvas globe.
export const homeTestimonials: HomeTestimonial[] = clientReviews.map((review, index) => {
  const location = homeTestimonialLocations[index];
  const name = review.clientName ?? `Demo Client ${String(index + 1).padStart(2, "0")}`;

  return {
    ...location,
    id: review.id,
    quote: review.quote,
    shortQuote: review.quote.length > 96 ? `${review.quote.slice(0, 93).trimEnd()}…` : review.quote,
    name,
    role: review.position ?? "Client partner",
    organisation: review.company ?? "Sample organisation",
    sample: true,
  };
});
