import Image from "next/image";
import type { KeyboardEvent } from "react";
import type { ClientReview } from "@/data/client-reviews";
import styles from "./testimonials.module.css";

const defaultPortrait = "/noimageimage.svg";

export function TestimonialCard({
  review,
  featured = false,
  index = 0,
  showIndex = true,
  active = false,
  cardClassName = "",
  tabIndex,
  onSelect,
}: {
  review: ClientReview;
  featured?: boolean;
  index?: number;
  showIndex?: boolean;
  active?: boolean;
  cardClassName?: string;
  tabIndex?: number;
  onSelect?: () => void;
}) {
  const name = review.clientName?.trim() || "Client partner";
  const details = [review.position?.trim(), review.company?.trim()].filter(Boolean);
  const portrait = defaultPortrait;

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!onSelect || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    onSelect();
  };

  return (
    <article
      aria-pressed={onSelect ? active : undefined}
      className={`${styles.card} ${featured ? styles.featuredCard : styles.standardCard} ${cardClassName}`}
      onClick={onSelect}
      onKeyDown={onSelect ? handleKeyDown : undefined}
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? (tabIndex ?? 0) : undefined}
    >
      <div className={styles.cardTopline}>
        {showIndex && <span className={styles.cardIndex}>{String(index + 1).padStart(2, "0")}</span>}
        <span aria-hidden="true" className={styles.quoteIcon}>
          “
        </span>
      </div>

      <blockquote className={styles.quote}>
        <p>{review.quote}</p>
      </blockquote>

      <footer className={styles.author}>
        <span className={styles.avatar}>
          <Image alt="" className={styles.avatarImage} fill sizes="48px" src={portrait} />
        </span>

        <span className={styles.authorText}>
          <span className={styles.authorName}>{name}</span>
          {details.length > 0 && <span className={styles.authorDetails}>{details.join(" · ")}</span>}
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
