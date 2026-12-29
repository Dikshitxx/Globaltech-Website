"use client";

import { useState } from "react";
import FaqItemCard from "@/components/ui/faq-item";
import type { FaqItem } from "@/data/faqs";

export default function ContactFaq({ items }: { items: FaqItem[] }) {
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());

  const toggle = (id: string) => {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <FaqItemCard
          answer={item.answer}
          answerHtml={item.answerHtml}
          isOpen={openIds.has(item.id)}
          key={item.id}
          onToggle={() => toggle(item.id)}
          question={item.question}
        />
      ))}
    </div>
  );
}
