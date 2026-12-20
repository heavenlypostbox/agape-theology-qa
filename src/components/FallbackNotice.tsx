"use client";

import { useState } from "react";
import { BookmarkCheck, BookmarkPlus, MailQuestion, RotateCcw } from "lucide-react";

interface FallbackNoticeProps {
  message: string;
  query: string;
  onReset: () => void;
  onSaveQuestion: (question: string) => void;
}

export default function FallbackNotice({
  message,
  query,
  onReset,
  onSaveQuestion,
}: FallbackNoticeProps) {
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    onSaveQuestion(trimmed);
    setSaved(true);
  };

  return (
    <div className="felt-card felt-stitch-inner rounded-3xl border border-cream-300/90 px-6 py-12 text-center">
      <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full border border-cream-300 bg-cream-200/80 text-skysoft-700 shadow-sm">
        <MailQuestion className="h-6 w-6" />
      </div>

      {query.trim() && (
        <p className="mb-2 text-xs font-medium text-ink-400">
          검색어: “{query.trim()}”
        </p>
      )}

      <p className="mx-auto max-w-md font-serif text-base leading-relaxed text-ink-800 sm:text-lg">
        {message}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        {query.trim() && (
          <button
            type="button"
            onClick={handleSave}
            disabled={saved}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
              saved
                ? "border border-cream-300 bg-cream-200/80 text-ink-800"
                : "felt-pill-active bg-skysoft-600 text-cream-50 hover:bg-skysoft-700"
            }`}
          >
            {saved ? (
              <>
                <BookmarkCheck className="h-4 w-4" />
                질문이 기록되었습니다
              </>
            ) : (
              <>
                <BookmarkPlus className="h-4 w-4" />
                이 질문 기록해 두기
              </>
            )}
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-full border border-skysoft-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 transition hover:bg-skysoft-50"
        >
          <RotateCcw className="h-4 w-4" />
          전체 문답 보기
        </button>
      </div>
    </div>
  );
}
