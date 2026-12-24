import Image from "next/image";
import Link from "next/link";
import type { ClientReview } from "@/data/client-reviews";
import type { PublicClient, PublicTestimonial } from "@/lib/clients";
import { TestimonialCard } from "./testimonial-card";
import TestimonialReveal from "./testimonial-reveal";
import styles from "./testimonials.module.css";

export { TestimonialCard };

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`h-4 w-4 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.8] ${className}`}
      viewBox="0 0 16 16"
    >
      <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
    </svg>
  );
}

function SampleNotice({ sample }: { sample: boolean }) {
  if (!sample) return null;

  return (
    <p className={styles.sampleNotice}>
      <span aria-hidden="true" className={styles.sampleDot} />
      Sample content for layout preview
    </p>
  );
}

export function TestimonialBento({
  reviews,
  featuredFirst = false,
  className = "",
}: {
  reviews: ClientReview[];
  featuredFirst?: boolean;
  className?: string;
}) {
  if (reviews.length === 0) {
    return (
      <div className={styles.emptyState}>
        Client stories will appear here soon.
      </div>
    );
  }

  return (
    <div className={`${styles.bento} ${featuredFirst ? styles.homeBento : styles.collectionBento} ${className}`}>
      {reviews.map((review, index) => {
        const featured = featuredFirst && index === 0;
        const placement = featured
          ? styles.placementLead
          : featuredFirst && (index === 1 || index === 2)
            ? styles.placementSide
            : !featuredFirst && index === 0
              ? styles.placementWide
              : !featuredFirst && index === 1
                ? styles.placementNarrow
                : styles.placementTile;

        return (
          <TestimonialReveal
            className={placement}
            delay={Math.min(index, 4) * 85}
            key={review.id}
          >
            <TestimonialCard
              featured={featured}
              index={index}
              review={review}
            />
          </TestimonialReveal>
        );
      })}
    </div>
  );
}

export function HomepageTestimonials({ reviews, sample }: { reviews: ClientReview[]; sample: boolean }) {
  const previewReviews = reviews.slice(0, 3);
  return (
    <section
      aria-labelledby="home-testimonials-heading"
      className={styles.homeSection}
      id="testimonials"
    >
      <div className={styles.container}>
        <div className={styles.homeIntro}>
          <div>
            <p className={styles.eyebrow}>Client stories</p>
            <h2 className={styles.homeHeading} id="home-testimonials-heading">
              What Our Clients Say
            </h2>
            <p className={styles.homeDescription}>
              Thoughtful technology starts with listening. Here&apos;s what our
              client partners have to say about working with GlobalTech.
            </p>
            <SampleNotice sample={sample} />
          </div>
        </div>

        <TestimonialBento featuredFirst reviews={previewReviews} />

        <div className={styles.homeAction}>
          <Link className={styles.textLink} href="/testimonials">
            View All Testimonials
            <Arrow className={styles.actionArrow} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function ClientTrustBar({ clients }: { clients: PublicClient[] }) {
  return (
    <section aria-label="Selected GlobalTech clients" className={styles.trustSection}>
      <div className={`${styles.container} ${styles.trustContainer}`}>
        <p className={styles.trustLabel}>Trusted by organisations across industries</p>
        <ul className={styles.trustLogos}>
          {clients.map((client) => (
            <li className={styles.trustLogo} key={client.id}>
              <Image
                alt={client.logoAlt}
                className={styles.trustImage}
                height={80}
                sizes="(min-width: 1024px) 130px, (min-width: 640px) 120px, 28vw"
                src={client.logo}
                width={180}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function TestimonialsPageExperience({
  reviews,
  sample,
  trustClients,
}: {
  reviews: ClientReview[];
  sample: boolean;
  trustClients: PublicClient[];
}) {
  const [featuredReview, ...collection] = reviews;

  return (
    <main className={styles.pageMain}>
      <section aria-labelledby="testimonials-page-heading" className={styles.pageHero}>
        <div className={`${styles.container} ${styles.pageHeroInner}`}>
          <p className={styles.eyebrow}>Built on lasting partnerships</p>
          <h1 className={styles.pageHeading} id="testimonials-page-heading">
            What Our Clients <span>Say</span>
          </h1>
          <p className={styles.pageDescription}>
            A closer look at the people and organisations we work alongside,
            and the care behind every technology partnership.
          </p>
          <SampleNotice sample={sample} />
        </div>
      </section>

      <ClientTrustBar clients={trustClients} />

      {featuredReview && (
        <section aria-labelledby="featured-review-heading" className={styles.featuredSection}>
          <div className={styles.container}>
            <div className={styles.sectionLabelRow}>
              <div>
                <p className={styles.eyebrow}>A client perspective</p>
                <h2 className={styles.sectionHeading} id="featured-review-heading">
                  Partnership, in their words.
                </h2>
              </div>
            </div>
            <TestimonialReveal>
              <TestimonialCard featured index={0} review={featuredReview} />
            </TestimonialReveal>
          </div>
        </section>
      )}

      {collection.length > 0 && (
        <section aria-labelledby="more-reviews-heading" className={styles.collectionSection}>
          <div className={styles.container}>
            <div className={styles.collectionIntro}>
              <div>
                <p className={styles.eyebrow}>More client stories</p>
                <h2 className={styles.sectionHeading} id="more-reviews-heading">
                  Work that makes a difference.
                </h2>
              </div>
              <p className={styles.collectionDescription}>
                Every organisation has a different challenge. We bring the
                right people and technology together to make progress feel clear.
              </p>
            </div>
            <TestimonialBento reviews={collection} />
          </div>
        </section>
      )}

      <section aria-labelledby="testimonial-contact-heading" className={styles.contactSection}>
        <div className={`${styles.container} ${styles.contactPanel}`}>
          <div>
            <p className={styles.contactEyebrow}>Your next chapter</p>
            <h2 id="testimonial-contact-heading">
              Let&apos;s make technology work for you.
            </h2>
            <p>
              Tell us where you&apos;re headed. We&apos;ll help you find a clear
              next step.
            </p>
          </div>
          <Link className={styles.contactButton} href="/contact">
            Talk to our team
            <Arrow className={styles.actionArrow} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export function ClientTestimonialsPreview({ reviews }: { reviews: PublicTestimonial[] }) {
  if (!reviews.length) return null;
  const preview = reviews.slice(0, 3);
  return (
    <section aria-labelledby="clients-testimonials-heading" className={styles.homeSection}>
      <div className={styles.container}>
        <div className={styles.homeIntro}>
          <div>
            <p className={styles.eyebrow}>Client stories</p>
            <h2 className={styles.homeHeading} id="clients-testimonials-heading">
              What our clients say
            </h2>
            <SampleNotice sample={preview.some((review) => review.sample)} />
          </div>
        </div>
        <TestimonialBento featuredFirst reviews={preview} />
        <div className={styles.homeAction}>
          <Link className={styles.textLink} href="/testimonials">
            View all testimonials
            <Arrow className={styles.actionArrow} />
          </Link>
        </div>
      </div>
    </section>
  );
}
