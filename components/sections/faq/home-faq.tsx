"use client";

import Link from "next/link";
import { useState } from "react";
import FaqItem from "@/components/ui/faq-item";
import type { FaqItem as Faq } from "@/data/faqs";
import styles from "./faq.module.css";

function ArrowIcon() {
  return (
    <svg aria-hidden="true" className={styles.arrowIcon} fill="none" viewBox="0 0 16 16">
      <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
    </svg>
  );
}

export default function HomeFaq({ items }: { items: Faq[] }) {
  const featuredFaqs = items;
  const [openId, setOpenId] = useState<string | null>(featuredFaqs[0]?.id ?? null);

  return (
    <section aria-labelledby="home-faq-heading" className={styles.homeSection}>
      <div className={styles.container}>
        <div className={styles.homeLayout}>
          <div className={styles.homeIntro}>
            <p className={styles.eyebrow}>A little more clarity</p>
            <h2 className={styles.homeHeading} id="home-faq-heading">
              Frequently Asked Questions
            </h2>
            <p className={styles.homeDescription}>
              Find quick answers about GlobalTech&apos;s services, software work
              and support.
            </p>
            <Link className={styles.homeLink} href="/faq">
              Explore All FAQs
              <ArrowIcon />
            </Link>
          </div>

          <div className={styles.accordion}>
            {featuredFaqs.map((item) => (
              <FaqItem
                answer={item.answer}
                answerHtml={item.answerHtml}
                isOpen={openId === item.id}
                key={item.id}
                onToggle={() => setOpenId((current) => (current === item.id ? null : item.id))}
                question={item.question}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
