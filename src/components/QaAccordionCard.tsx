"use client";

import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  ExternalLink,
  FileText,
  Quote,
  Sparkles,
  Youtube,
} from "lucide-react";
import type { TheologyCategory, TheologyQaItem } from "@/types/theology";

interface QaAccordionCardProps {
  item: TheologyQaItem;
  category?: TheologyCategory;
  isOpen: boolean;
  isNew: boolean;
  showReviewBadge?: boolean;
  onToggle: () => void;
  onKeywordClick: (keyword: string) => void;
}

export default function QaAccordionCard({
  item,
  category,
  isOpen,
  isNew,
  showReviewBadge = false,
  onToggle,
  onKeywordClick,
}: QaAccordionCardProps) {
  const panelId = `qa-panel-${item.id}`;
  const buttonId = `qa-btn-${item.id}`;

  return (
    <article
      className={`rounded-2xl border bg-white transition-all duration-200 ${
        isOpen
          ? "border-skysoft-300 shadow-soft"
          : "border-skysoft-200/75 shadow-card hover:border-skysoft-300/80"
      }`}
    >
      <h2 className="m-0">
        <button
          id={buttonId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-start justify-between gap-4 px-5 py-5 text-left sm:px-6 sm:py-5"
        >
          <div className="min-w-0 flex-1">
            {/* Top metadata pills */}
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              {category && (
                <span className="inline-flex items-center rounded-full bg-skysoft-100 px-2.5 py-0.5 text-[11px] font-semibold text-skysoft-700">
                  {category.nameKo}
                </span>
              )}
              {isNew && (
                <span className="inline-flex items-center gap-1 rounded-full bg-skysoft-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  <Sparkles className="h-2.5 w-2.5" />
                  신규 추가됨
                </span>
              )}
              {showReviewBadge && item.needsReview && (
                <span
                  className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800"
                  title={item.reviewReason || "카테고리 또는 내용 검토가 필요합니다."}
                >
                  <AlertCircle className="h-3 w-3" />
                  검토 필요
                </span>
              )}
              {item.scriptures.length > 0 && (
                <span className="inline-flex items-center gap-1 text-[11px] text-ink-400">
                  <BookOpen className="h-3 w-3" />
                  {item.scriptures.slice(0, 2).join(", ")}
                </span>
              )}
            </div>

            {/* Question */}
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 shrink-0 font-serif text-base font-bold text-skysoft-500 sm:text-lg">
                Q.
              </span>
              <span className="text-[15px] font-semibold leading-snug text-ink-900 sm:text-[17px]">
                {item.question}
              </span>
            </div>
          </div>

          <span
            aria-hidden="true"
            className={`mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-transform duration-200 ${
              isOpen
                ? "rotate-180 border-skysoft-200 bg-skysoft-50 text-skysoft-600"
                : "border-cream-200 bg-cream-50 text-ink-400"
            }`}
          >
            <ChevronDown className="h-4 w-4" />
          </span>
        </button>
      </h2>

      {/* Smooth accordion body */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-skysoft-100 px-5 pb-6 pt-5 sm:px-6">
            {/* Review reason notice when flagged (admin mode only) */}
            {showReviewBadge && item.needsReview && item.reviewReason && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs leading-relaxed text-amber-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  <strong className="font-semibold">검토 사유:</strong> {item.reviewReason}
                </span>
              </div>
            )}

            {/* Key summary callout */}
            <div className="mb-5 rounded-xl border border-skysoft-200/70 bg-skysoft-50/75 px-4 py-3.5">
              <p className="text-sm font-medium leading-relaxed text-skysoft-900 sm:text-[15px]">
                {item.summary}
              </p>
            </div>

            {/* Answer paragraphs */}
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 shrink-0 font-serif text-base font-bold text-skysoft-600 sm:text-lg">
                A.
              </span>
              <div className="space-y-3.5 text-sm leading-[1.85] text-ink-700 sm:text-[15.5px]">
                {item.answerParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Optional church history sub-quote */}
            {item.subQuote && (
              <blockquote className="mt-5 rounded-xl border-l-4 border-skysoft-300 bg-cream-100 px-4 py-3.5">
                <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-skysoft-700">
                  <Quote className="h-3 w-3" />
                  교회사 보조 인용
                </div>
                <p className="font-serif text-sm italic leading-relaxed text-ink-800">
                  “{item.subQuote.text}”
                </p>
                <footer className="mt-1.5 text-xs text-ink-500">
                  — {item.subQuote.author}
                  {item.subQuote.note ? ` · ${item.subQuote.note}` : ""}
                </footer>
              </blockquote>
            )}

            {/* Keywords */}
            {item.keywords.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-1.5">
                {item.keywords.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => onKeywordClick(kw)}
                    className="rounded-md bg-cream-100 px-2 py-0.5 text-xs text-ink-500 transition hover:bg-skysoft-100 hover:text-skysoft-700"
                  >
                    #{kw}
                  </button>
                ))}
              </div>
            )}

            {/* Source badges */}
            <div className="mt-5 border-t border-cream-200 pt-4">
              <p className="mb-2 text-[11px] font-semibold tracking-wide text-ink-400">
                근거 출처 {item.publishedAt ? `(${item.publishedAt} 발행)` : ""}
              </p>
              <div className="flex flex-col gap-2">
                {item.sources.map((src, idx) => (
                  <a
                    key={idx}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex w-fit max-w-full items-center gap-2 rounded-xl border border-skysoft-200/80 bg-cream-50 px-3 py-2 text-xs text-ink-700 transition hover:border-skysoft-400 hover:bg-skysoft-50 hover:text-skysoft-900"
                  >
                    {src.type === "youtube" ? (
                      <Youtube className="h-4 w-4 shrink-0 text-skysoft-600" />
                    ) : (
                      <FileText className="h-4 w-4 shrink-0 text-skysoft-600" />
                    )}
                    <span className="shrink-0 rounded bg-skysoft-100 px-1.5 py-0.5 text-[10px] font-semibold text-skysoft-700">
                      {src.type === "youtube" ? "YouTube" : "Blog"} · {src.year}
                    </span>
                    <span className="truncate font-medium">{src.title}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-ink-400 transition group-hover:text-skysoft-600" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
