import Image from "next/image";
import Link from "next/link";
import {
  areClientReviewsSample,
  clientReviews,
  type ClientReview,
} from "@/data/clientsreview";
import { clientsPageClients, homepageTickerClients } from "@/data/clients";
import TestimonialReveal from "@/components/testimonial-reveal";
import styles from "./testimonials.module.css";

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

function getInitials(name?: string) {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join("") || "GT";
}

export function TestimonialCard({
  review,
  featured = false,
  index = 0,
}: {
  review: ClientReview;
  featured?: boolean;
  index?: number;
}) {
  const name = review.clientName?.trim() || "Client partner";
  const details = [review.position?.trim(), review.company?.trim()].filter(Boolean);

  return (
    <article className={`${styles.card} ${featured ? styles.featuredCard : styles.standardCard}`}>
      <div className={styles.cardTopline}>
        <span className={styles.cardIndex}>{String(index + 1).padStart(2, "0")}</span>
        <span className={styles.quoteIcon} aria-hidden="true">
          “
        </span>
      </div>

      <blockquote className={styles.quote}>
        <p>{review.quote}</p>
      </blockquote>

      <footer className={styles.author}>
        {review.portrait ? (
          <span className={styles.avatar}>
            <Image
              alt=""
              className={styles.avatarImage}
              fill
              sizes="48px"
              src={review.portrait}
            />
          </span>
        ) : (
          <span aria-hidden="true" className={styles.avatarFallback}>
            {getInitials(name)}
          </span>
        )}

        <span className={styles.authorText}>
          <span className={styles.authorName}>{name}</span>
          {details.length > 0 && (
            <span className={styles.authorDetails}>{details.join(" · ")}</span>
          )}
        </span>

        {review.companyLogo && (
          <span className={styles.companyLogo}>
            <Image
              alt={review.company ? `${review.company} logo` : "Client logo"}
              height={40}
              sizes="96px"
              src={review.companyLogo}
              width={120}
            />
          </span>
        )}
      </footer>
    </article>
  );
}

function SampleNotice() {
  if (!areClientReviewsSample) return null;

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

export function HomepageTestimonials() {
  const previewReviews = clientReviews.slice(0, 3);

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
            <SampleNotice />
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

function ClientTrustBar() {
  const clients = [...homepageTickerClients, ...clientsPageClients];

  return (
    <section aria-label="Selected GlobalTech clients" className={styles.trustSection}>
      <div className={`${styles.container} ${styles.trustContainer}`}>
        <p className={styles.trustLabel}>Trusted by organisations across industries</p>
        <ul className={styles.trustLogos}>
          {clients.map((client) => (
            <li className={styles.trustLogo} key={client.id}>
              <Image
                alt={`${client.name} logo`}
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

export function TestimonialsPageExperience() {
  const [featuredReview, ...collection] = clientReviews;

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
          <SampleNotice />
        </div>
      </section>

      <ClientTrustBar />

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
          <Link className={styles.contactButton} href="/#contact">
            Talk to our team
            <Arrow className={styles.actionArrow} />
          </Link>
        </div>
      </section>
    </main>
  );
}
