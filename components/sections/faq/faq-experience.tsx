"use client";

import Link from "next/link";
import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { FaqItem } from "@/data/faqs";
import FaqItemCard from "@/components/ui/faq-item";
import styles from "./faq.module.css";

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className={styles.arrowIcon}
      fill="none"
      viewBox="0 0 16 16"
    >
      <path d="M2.5 8h10M8 3.5 12.5 8 8 12.5" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" className={styles.searchIcon} fill="none" viewBox="0 0 24 24">
      <circle cx="10.8" cy="10.8" r="6.3" />
      <path d="m15.5 15.5 4.2 4.2" />
    </svg>
  );
}

function FAQAccordion({ items, query = "" }: { items: FaqItem[]; query?: string }) {
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const questionButtons = useRef<Record<string, HTMLButtonElement | null>>({});

  const toggleQuestion = (id: string) => {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleQuestionKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;

    if (event.key === "ArrowDown") nextIndex = (index + 1) % items.length;
    else if (event.key === "ArrowUp") nextIndex = (index - 1 + items.length) % items.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = items.length - 1;

    if (nextIndex === null) return;
    event.preventDefault();
    questionButtons.current[items[nextIndex].id]?.focus();
  };

  if (items.length === 0) return null;

  return (
    <div className={styles.accordion}>
      {items.map((item, index) => (
        <FaqItemCard
          answer={item.answer}
          answerHtml={item.answerHtml}
          className={styles.resultItem}
          highlightQuery={query}
          isOpen={openIds.has(item.id)}
          key={item.id}
          number={String(index + 1).padStart(2, "0")}
          onKeyDown={(event) => handleQuestionKeyDown(event, index)}
          onToggle={() => toggleQuestion(item.id)}
          question={item.question}
          buttonRef={(node) => {
            questionButtons.current[item.id] = node;
          }}
        />
      ))}
    </div>
  );
}
function FAQBrowser({ items, categories }: { items: FaqItem[]; categories: string[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Questions");
  const normalizedQuery = query.trim().toLocaleLowerCase();

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        const inCategory = category === "All Questions" || item.category === category;
        const matchesQuery =
          normalizedQuery.length === 0 ||
          `${item.question} ${item.answer}`.toLocaleLowerCase().includes(normalizedQuery);
        return inCategory && matchesQuery;
      }),
    [items, category, normalizedQuery],
  );

  const getCount = (value: string) =>
    value === "All Questions"
      ? items.length
      : items.filter((item) => item.category === value).length;

  const resetFilters = () => {
    setQuery("");
    setCategory("All Questions");
  };

  return (
    <div className={styles.browser}>
      <div className={styles.searchRow}>
        <div className={styles.searchField}>
          <SearchIcon />
          <input
            aria-label="Search FAQ questions and answers"
            autoComplete="off"
            id="faq-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search questions or answers"
            type="search"
            value={query}
          />
          {query && (
            <button
              aria-label="Clear FAQ search"
              className={styles.clearButton}
              onClick={() => setQuery("")}
              type="button"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div aria-label="Filter frequently asked questions by category" className={styles.categoryScroller} role="group">
        <div className={styles.categoryList}>
          {["All Questions", ...categories].map((item) => {
            const isActive = category === item;
            return (
              <button
                aria-pressed={isActive}
                className={`${styles.categoryButton} ${isActive ? styles.categoryButtonActive : ""}`}
                key={item}
                onClick={() => setCategory(item)}
                type="button"
              >
                <span>{item}</span>
                <span aria-hidden="true" className={styles.categoryCount}>
                  {getCount(item)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p aria-live="polite" className={styles.resultCount} role="status">
        {filteredItems.length === 1
          ? "1 answer"
          : `${filteredItems.length} answers`}
      </p>

      {filteredItems.length > 0 ? (
        <FAQAccordion items={filteredItems} query={query} />
      ) : (
        <div className={styles.emptyState}>
          <span aria-hidden="true" className={styles.emptyIcon}>
            <SearchIcon />
          </span>
          <h2>No answers found</h2>
          <p>
            Try a different search or choose another category to see more answers.
          </p>
          <button className={styles.resetButton} onClick={resetFilters} type="button">
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

function FAQContactCta() {
  return (
    <section aria-labelledby="faq-contact-heading" className={styles.contactSection}>
      <div className={`${styles.container} ${styles.contactPanel}`}>
        <div>
          <p className={styles.eyebrow}>Still have a question?</p>
          <h2 id="faq-contact-heading">Talk with the GlobalTech team.</h2>
          <p>Share what you&apos;re looking for and start a conversation with us.</p>
        </div>
        <Link className={styles.contactButton} href="/contact">
          Contact Us
          <ArrowIcon />
        </Link>
      </div>
    </section>
  );
}

export function FaqPageExperience({ items, categories, title, description, introHtml }: { items: FaqItem[]; categories: string[]; title: string; description: string; introHtml?: string }) {
  return (
    <main className={styles.pageMain}>
      <section aria-labelledby="faq-page-heading" className={styles.pageHero}>
        <div className={`${styles.container} ${styles.pageHeroInner}`}>
          <p className={styles.eyebrow}>Answers for your next step</p>
          <h1 className={styles.pageHeading} id="faq-page-heading">
            {title}
          </h1>
          {introHtml ? <div className={styles.pageDescription} dangerouslySetInnerHTML={{ __html: introHtml }} /> : <p className={styles.pageDescription}>{description}</p>}
        </div>
      </section>

      <section aria-label="Search and browse frequently asked questions" className={styles.faqSection}>
        <div className={styles.container}>
          <FAQBrowser items={items} categories={categories} />
        </div>
      </section>

      <FAQContactCta />
    </main>
  );
}
