"use client";

import { Mail, RefreshCw, Search, Sparkles, X } from "lucide-react";

interface SearchHeroProps {
  title: string;
  subtitle: string;
  channelName: string;
  archiveStartYear: number;
  lastSyncedLabel: string;
  totalCount: number;
  newCount: number;
  query: string;
  onQueryChange: (value: string) => void;
  suggestedKeywords: string[];
  onKeywordClick: (keyword: string) => void;
}

export default function SearchHero({
  title,
  subtitle,
  channelName,
  archiveStartYear,
  lastSyncedLabel,
  totalCount,
  newCount,
  query,
  onQueryChange,
  suggestedKeywords,
  onKeywordClick,
}: SearchHeroProps) {
  return (
    <header className="relative overflow-hidden border-b border-skysoft-200/70 bg-gradient-to-b from-skysoft-100/80 via-skysoft-50/70 to-cream-50/40 pb-10 pt-8 sm:pb-14 sm:pt-12">
      {/* Soft ambient pastel clouds */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-skysoft-200/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-8 h-80 w-80 rounded-full bg-cream-200/60 blur-3xl"
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
        {/* Top brand & last sync status bar */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-skysoft-200 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-skysoft-700 shadow-sm backdrop-blur">
            <Mail className="h-3.5 w-3.5 text-skysoft-500" />
            <span>
              {channelName} · {archiveStartYear}– 아카이브
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
            {newCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-skysoft-300/80 bg-skysoft-100 px-2.5 py-1 font-semibold text-skysoft-700">
                <Sparkles className="h-3 w-3 text-skysoft-500" />
                신규 {newCount}건
              </span>
            )}
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-cream-300/80 bg-white/80 px-3 py-1 text-ink-500 backdrop-blur"
              title="GitHub Actions 자동 동기화 기준 시각"
            >
              <RefreshCw className="h-3 w-3 text-skysoft-500" />
              <span>마지막 동기화: {lastSyncedLabel}</span>
            </span>
          </div>
        </div>

        {/* Title & subtitle */}
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-skysoft-900 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-700 sm:text-base">
            {subtitle}
          </p>
        </div>

        {/* Search input */}
        <div className="mx-auto mt-7 max-w-2xl">
          <label htmlFor="agape-search" className="sr-only">
            궁금한 신학 질문이나 키워드 검색
          </label>
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 h-5 w-5 text-skysoft-500"
            />
            <input
              id="agape-search"
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={`궁금한 질문을 편하게 물어보세요 (예: 노아의 홍수는 왜 일어났나요? · 총 ${totalCount}문답)`}
              className="w-full rounded-2xl border border-skysoft-200 bg-white/95 py-4 pl-12 pr-11 text-sm text-ink-900 shadow-soft outline-none transition placeholder:text-ink-400 focus:border-skysoft-400 focus:ring-4 focus:ring-skysoft-200/50 sm:text-base"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="검색어 지우기"
                className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-400 transition hover:bg-skysoft-50 hover:text-ink-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Suggested keyword chips */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <span className="mr-1 text-xs text-ink-400">추천 키워드</span>
            {suggestedKeywords.map((kw) => {
              const isActive = query.trim().toLowerCase() === kw.toLowerCase();
              return (
                <button
                  key={kw}
                  type="button"
                  onClick={() => onKeywordClick(isActive ? "" : kw)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    isActive
                      ? "bg-skysoft-500 text-white shadow-sm"
                      : "border border-skysoft-200/80 bg-white/80 text-skysoft-700 hover:border-skysoft-300 hover:bg-skysoft-50"
                  }`}
                >
                  #{kw}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
