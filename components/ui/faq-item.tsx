import { useId, type KeyboardEvent, type ReactNode, type Ref } from "react";

function HighlightedText({ text, query }: { text: string; query?: string }) {
  const trimmedQuery = query?.trim();
  if (!trimmedQuery) return <>{text}</>;

  const escapedQuery = trimmedQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escapedQuery})`, "gi"));

  return (
    <>
      {parts.map((part, index) =>
        part.toLocaleLowerCase() === trimmedQuery.toLocaleLowerCase() ? (
          <mark
            className="rounded-[2px] bg-[#D6EAFC] px-[0.08em] text-[#0F2746]"
            key={`${index}-${part}`}
          >
            {part}
          </mark>
        ) : (
          <span key={`${index}-${part}`}>{part}</span>
        ),
      )}
    </>
  );
}

export type FaqItemProps = {
  question: string;
  answer: string | ReactNode;
  answerHtml?: string;
  isOpen: boolean;
  onToggle: () => void;
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
  buttonRef?: Ref<HTMLButtonElement>;
  number?: string;
  highlightQuery?: string;
  className?: string;
};

export default function FaqItem({
  question,
  answer,
  answerHtml,
  isOpen,
  onToggle,
  onKeyDown,
  buttonRef,
  number,
  highlightQuery,
  className = "",
}: FaqItemProps) {
  const id = useId();
  const questionId = `faq-question-${id}`;
  const answerId = `faq-answer-${id}`;

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white shadow-[0_8px_30px_rgba(17,24,39,0.06)] transition-[border-color,background-color,box-shadow] duration-200 hover:border-[#CFE3FA] hover:shadow-[0_18px_44px_rgba(15,39,70,0.09)] motion-reduce:transition-none ${
        isOpen ? "border-[#CFE3FA] bg-[#F9FBFE]" : "border-[#E1E8EF]"
      } ${className}`}
    >
      <div className="flex items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-5 sm:py-4">
        {number && (
          <span
            aria-hidden="true"
            className="w-7 shrink-0 text-center text-xs font-bold tracking-[0.08em] text-[#90A4BD]"
          >
            {number}
          </span>
        )}

        <button
          aria-controls={answerId}
          aria-expanded={isOpen}
          className="flex min-h-11 min-w-0 flex-1 items-center justify-between gap-3 rounded-md text-left text-[#111827] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BEE] sm:gap-4 lg:min-h-10"
          id={questionId}
          onClick={onToggle}
          onKeyDown={onKeyDown}
          ref={buttonRef}
          type="button"
        >
          <span className="min-w-0 flex-1 break-words text-[15px] font-semibold leading-6 tracking-[-0.02em] sm:text-base">
            <HighlightedText query={highlightQuery} text={question} />
          </span>
          <span
            aria-hidden="true"
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#DCE9F7] bg-[#EEF5FF] text-[#087BEE] transition-transform duration-200 motion-reduce:transition-none ${
              isOpen ? "rotate-45" : "rotate-0"
            }`}
          >
            <svg className="h-4 w-4 fill-none stroke-current" viewBox="0 0 16 16">
              <path d="M8 3v10M3 8h10" strokeLinecap="round" strokeWidth="1.7" />
            </svg>
          </span>
        </button>
      </div>

      <div
        aria-hidden={!isOpen}
        aria-labelledby={questionId}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
        id={answerId}
        role="region"
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-[#E1E8EF] px-4 pb-4 pt-3.5 sm:px-5 sm:pb-5 sm:pt-4">
            <div className="m-0 text-sm leading-6 text-[#64748B] sm:text-[15px] sm:leading-7 [&_a]:text-[#087BEE] [&_a]:underline [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5">
              {answerHtml ? (
                <div dangerouslySetInnerHTML={{ __html: answerHtml }} />
              ) : typeof answer === "string" ? (
                <HighlightedText query={highlightQuery} text={answer} />
              ) : (
                answer
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
