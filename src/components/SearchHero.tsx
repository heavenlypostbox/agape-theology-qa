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
    <header className="relative pb-6 sm:pb-8">
      {/* Full-bleed Magazine Cover Hero */}
      <div className="relative min-h-[420px] w-full overflow-hidden bg-[#2A1B10] sm:min-h-[490px] md:min-h-[540px]">
        {/* Background illustration */}
        <img
          src="/hero-study.jpg"
          alt="따뜻한 서재에서 예수님과 함께 성경 두루마리를 나누는 양모 펠트 일러스트"
          className="absolute inset-0 h-full w-full object-cover object-[52%_34%]"
        />

        {/* Top soft vignette for brand/sync bar readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#23150C]/65 via-[#23150C]/25 to-transparent"
        />

        {/* Bottom warm editorial gradient over desk area (keeps characters' faces clear) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-[#24160C]/90 via-[#24160C]/45 to-transparent"
        />

        {/* Cover content overlay */}
        <div className="relative z-10 mx-auto flex min-h-[420px] max-w-4xl flex-col justify-between px-4 pb-14 pt-5 sm:min-h-[490px] sm:px-6 sm:pb-16 sm:pt-7 md:min-h-[540px]">
          {/* Top bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#2A1B10]/55 px-3.5 py-1.5 text-xs font-bold text-[#FFF9F0] shadow-sm backdrop-blur-md">
              <Mail className="h-3.5 w-3.5 text-[#F2C37B]" />
              <span>하늘우체통 아가페신학 아카이브</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {newCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#F2C37B]/45 bg-[#C8862E]/85 px-3 py-1 font-bold text-[#FFFDF9] shadow-sm backdrop-blur-md">
                  <Sparkles className="h-3 w-3" />
                  신규 {newCount}건
                </span>
              )}
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#2A1B10]/50 px-3 py-1 text-[#F6EBDC] backdrop-blur-md"
                title="GitHub Actions 자동 동기화 기준 시각"
              >
                <RefreshCw className="h-3 w-3 text-[#F2C37B]" />
                <span>마지막 동기화: {lastSyncedLabel}</span>
              </span>
            </div>
          </div>

          {/* Magazine cover title block (lower third, centered) */}
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-2 inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#F4CA86] drop-shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F4CA86]" />
              AGAPE SYSTEMATIC THEOLOGY
              <span className="h-1.5 w-1.5 rounded-full bg-[#F4CA86]" />
            </p>
            <h1
              className="font-sans text-[34px] font-black leading-[1.15] tracking-[-0.035em] text-[#FFFDF8] sm:text-[48px] md:text-[52px]"
              style={{
                textShadow:
                  "0 2px 14px rgba(32, 18, 9, 0.55), 0 1px 0 rgba(255, 246, 232, 0.35)",
              }}
            >
              {title}
            </h1>
            <div
              aria-hidden="true"
              className="mx-auto mt-3.5 w-20 border-b-2 border-dashed border-[#F4CA86]/75"
            />
            <p
              className="mt-3 text-[15px] font-semibold leading-relaxed text-[#FBF2E4] sm:text-[18px]"
              style={{ textShadow: "0 1px 10px rgba(32, 18, 9, 0.6)" }}
            >
              {subtitle}
            </p>
            <p className="mt-2.5 text-xs font-medium text-[#EBD9C1]/90">
              현재 <strong className="font-bold text-[#FFFDF8]">{totalCount}개</strong>의 아가페 문답 기록됨
            </p>
          </div>
        </div>
      </div>

      {/* Floating Tactile Felt Search Bar overlapping cover bottom */}
      <div className="relative z-20 mx-auto -mt-8 max-w-2xl px-4 sm:-mt-9 sm:px-6">
        <label htmlFor="agape-search" className="sr-only">
          궁금한 신학 질문이나 키워드 검색
        </label>
        <div className="felt-card rounded-[24px] border-2 border-cream-300 bg-cream-50/98 p-1.5 shadow-frame">
          <div className="relative flex items-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-cream-200/90 text-skysoft-600"
            >
              <Search className="h-4 w-4" />
            </span>
            <input
              id="agape-search"
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="궁금한 질문을 편하게 물어보세요"
              className="w-full rounded-[18px] border border-dashed border-transparent bg-transparent py-3.5 pr-11 text-[16px] text-ink-900 outline-none transition placeholder:text-[14.5px] placeholder:text-ink-400 focus:border-skysoft-300 focus:bg-white/80 sm:placeholder:text-[15.5px]"
              style={{ paddingLeft: "3.5rem" }}
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="검색어 지우기"
                className="absolute right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-400 transition hover:bg-cream-200/70 hover:text-ink-800"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Fabric-tag suggested keyword chips */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          <span className="mr-1 text-xs font-medium text-ink-500">
            추천 키워드
          </span>
          {suggestedKeywords.map((kw) => {
            const isActive = query.trim().toLowerCase() === kw.toLowerCase();
            return (
              <button
                key={kw}
                type="button"
                onClick={() => onKeywordClick(isActive ? "" : kw)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition duration-150 hover:-translate-y-0.5 ${
                  isActive
                    ? "felt-pill-active border-skysoft-600 bg-skysoft-600 text-cream-50"
                    : "felt-pill-idle border-cream-300/90 bg-cream-50/95 text-ink-700 hover:border-skysoft-300 hover:bg-cream-200/70"
                }`}
              >
                #{kw}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
