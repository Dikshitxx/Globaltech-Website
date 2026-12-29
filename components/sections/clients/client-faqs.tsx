"use client";

import { useState } from "react";
import FaqItem from "@/components/ui/faq-item";
import type { FaqItem as Faq } from "@/data/faqs";
import faqStyles from "@/components/sections/faq/faq.module.css";

export default function ClientFaqs({ items }: { items: Faq[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  if (!items.length) return null;

  return (
    <section aria-labelledby="client-faq-heading" className="bg-[#F5F9FE] px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
      <div className="mx-auto max-w-[1240px]">
        <header className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#1685E8]">Helpful answers</p>
          <h2 className="m-0 text-3xl font-semibold tracking-[-0.045em] text-[#111827] sm:text-4xl" id="client-faq-heading">
            Common questions
          </h2>
          <p className="mb-0 mt-3 text-sm leading-6 text-[#64748B] sm:text-base sm:leading-7">
            Answers drawn from GlobalTech&apos;s current website information.
          </p>
        </header>
        <div className="mx-auto grid max-w-[860px] gap-3">
          {items.map((item, index) => (
            <FaqItem
              answer={item.answer}
              answerHtml={item.answerHtml}
              className={faqStyles.resultItem}
              isOpen={openId === item.id}
              key={item.id}
              number={String(index + 1).padStart(2, "0")}
              onToggle={() => setOpenId((current) => current === item.id ? null : item.id)}
              question={item.question}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
