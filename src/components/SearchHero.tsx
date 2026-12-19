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
  lastSyncedLabel,
  totalCount,
  newCount,
  query,
  onQueryChange,
  suggestedKeywords,
  onKeywordClick,
}: SearchHeroProps) {
  return (
    <header className="relative overflow-hidden border-b border-cream-300/90 bg-gradient-to-b from-[#ECE0CC]/95 via-[#F5EBD9]/90 to-cream-100/70 pb-9 pt-6 sm:pb-12 sm:pt-9">
      {/* Subtle warm lamp-glow ambient accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-amberlamp-100/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-skysoft-200/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6">
        {/* Top brand & sync status bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-ink-800 shadow-sm backdrop-blur">
            <Mail className="h-3.5 w-3.5 text-skysoft-600" />
            <span>하늘우체통 아가페신학 아카이브</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-500">
            {newCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-skysoft-200 bg-skysoft-100/90 px-2.5 py-1 font-semibold text-skysoft-700">
                <Sparkles className="h-3 w-3 text-skysoft-600" />
                신규 {newCount}건
              </span>
            )}
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-cream-300/80 bg-white/75 px-3 py-1 text-ink-500 backdrop-blur"
              title="GitHub Actions 자동 동기화 기준 시각"
            >
              <RefreshCw className="h-3 w-3 text-amberlamp-600" />
              <span>마지막 동기화: {lastSyncedLabel}</span>
            </span>
          </div>
        </div>

        {/* Editorial Hero Card: Illustration + Needle-Felt Bold Gothic Title */}
        <div className="mb-7 overflow-hidden rounded-3xl border-2 border-cream-300/90 bg-cream-50/90 shadow-soft backdrop-blur-sm">
          <div className="grid items-center gap-0 md:grid-cols-12">
            {/* Illustration */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-cream-200 md:order-2 md:col-span-6 md:aspect-auto md:h-full md:min-h-[256px]">
              <img
                src="/hero-study.jpg"
                alt="따뜻한 서재에서 예수님과 함께 성경 두루마리를 나누는 일러스트"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 hidden w-10 bg-gradient-to-r from-[#FFFDF9]/55 to-transparent md:block"
              />
            </div>

            {/* Title & Subtitle */}
            <div className="flex flex-col justify-center px-6 py-6 text-center md:order-1 md:col-span-6 md:px-8 md:py-9 md:text-left">
              <p className="mb-2.5 inline-flex items-center justify-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-amberlamp-600 md:justify-start">
                <span className="h-1.5 w-1.5 rounded-full bg-amberlamp-400" />
                AGAPE SYSTEMATIC THEOLOGY
              </p>
              <h1 className="felt-title font-sans text-[30px] font-black leading-[1.18] tracking-[-0.035em] sm:text-[38px]">
                {title}
              </h1>
              {/* Subtle needle-felt stitch line */}
              <div
                aria-hidden="true"
                className="mx-auto mt-3.5 w-20 border-b-2 border-dashed border-skysoft-300/90 md:mx-0"
              />
              <p className="mt-3.5 text-sm font-medium leading-relaxed text-ink-600 sm:text-[15.5px]">
                {subtitle}
              </p>
              <p className="mt-3.5 text-xs text-ink-500">
                현재 <strong className="font-bold text-skysoft-700">{totalCount}개</strong>의 아가페 신학 문답이 기록되어 있습니다
              </p>
            </div>
          </div>
        </div>

        {/* Search input */}
        <div className="mx-auto max-w-2xl">
          <label htmlFor="agape-search" className="sr-only">
            궁금한 신학 질문이나 키워드 검색
          </label>
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 h-5 w-5 text-skysoft-600"
            />
            <input
              id="agape-search"
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={`궁금한 질문을 편하게 물어보세요 (예: 노아의 홍수는 왜 일어났나요? · 총 ${totalCount}문답)`}
              className="w-full rounded-2xl border border-cream-300 bg-white py-4 pl-12 pr-11 text-[16px] text-ink-900 shadow-soft outline-none transition placeholder:text-[14px] placeholder:text-ink-400 focus:border-skysoft-400 focus:ring-4 focus:ring-skysoft-200/60 sm:placeholder:text-[16px]"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="검색어 지우기"
                className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-400 transition hover:bg-cream-100 hover:text-ink-700"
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
                      ? "bg-skysoft-600 text-white shadow-sm"
                      : "border border-cream-300/90 bg-white/85 text-ink-700 hover:border-skysoft-300 hover:bg-skysoft-50 hover:text-skysoft-700"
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
