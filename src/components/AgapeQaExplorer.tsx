"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Bookmark, Sparkles, Trash2 } from "lucide-react";
import AppInstallPrompt from "./AppInstallPrompt";
import CategoryTabs from "./CategoryTabs";
import FallbackNotice from "./FallbackNotice";
import QaAccordionCard from "./QaAccordionCard";
import SearchHero from "./SearchHero";
import { searchQaItems } from "@/lib/searchQa";
import type { AgapeTheologyArchive, CategoryId } from "@/types/theology";

interface AgapeQaExplorerProps {
  archive: AgapeTheologyArchive;
}

const SAVED_QUESTIONS_KEY = "agape-qa-unrecorded-questions-v1";

const THEOLOGIAN_SPOTLIGHT = [
  "찰스 스펄전",
  "존 칼빈",
  "C.S. 루이스",
  "팀 켈러",
  "디트리히 본회퍼",
  "아우구스티누스",
  "헤르만 바빙크",
  "마르틴 루터",
  "조나단 에드워즈",
  "J.I. 패커",
  "존 스토트",
  "존 파이퍼",
  "데인 오틀런드",
  "유진 피터슨",
];

function shufflePick<T>(list: T[], count: number): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function formatSyncDateKst(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const formatted = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  return `${formatted} KST`;
}

function isWithinNewWindow(
  addedAt: string | undefined,
  referenceIso: string,
  windowDays: number
): boolean {
  if (!addedAt) return false;
  const added = new Date(addedAt).getTime();
  const ref = new Date(referenceIso).getTime();
  if (Number.isNaN(added) || Number.isNaN(ref)) return false;
  const diffDays = (ref - added) / (1000 * 60 * 60 * 24);
  return diffDays >= 0 && diffDays <= windowDays;
}

export default function AgapeQaExplorer({ archive }: AgapeQaExplorerProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | "all">(
    "all"
  );
  const [onlyNew, setOnlyNew] = useState(false);
  const [onlyNeedsReview, setOnlyNeedsReview] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [visibleCount, setVisibleCount] = useState(24);
  const [savedQuestions, setSavedQuestions] = useState<string[]>([]);
  const [rotatingKeywords, setRotatingKeywords] = useState<string[]>(
    archive.meta.suggestedKeywords.slice(0, 10)
  );

  // Build dynamic topic keyword pool from archive frequency + curated base keywords
  const topicKeywordPool = useMemo(() => {
    const freq = new Map<string, number>();
    for (const item of archive.items) {
      for (const rawKw of item.keywords) {
        const kw = rawKw.trim();
        // Keep clean conceptual Korean tags (2-8 chars, no digits/chapters)
        if (kw.length < 2 || kw.length > 8 || /\d/.test(kw)) continue;
        freq.set(kw, (freq.get(kw) ?? 0) + 1);
      }
    }
    const topFromArchive = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 48)
      .map(([kw]) => kw);
    return Array.from(
      new Set([...archive.meta.suggestedKeywords, ...topFromArchive])
    );
  }, [archive.items, archive.meta.suggestedKeywords]);

  const rotateSuggestedKeywords = () => {
    const topics = shufflePick(topicKeywordPool, 8);
    const scholars = shufflePick(THEOLOGIAN_SPOTLIGHT, 2);
    setRotatingKeywords([...topics, ...scholars]);
  };

  useEffect(() => {
    rotateSuggestedKeywords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicKeywordPool]);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("admin") === "1") setIsAdminMode(true);
    } catch {
      // Ignore URL errors
    }
    try {
      const raw = window.localStorage.getItem(SAVED_QUESTIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedQuestions(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistQuestions = (next: string[]) => {
    setSavedQuestions(next);
    try {
      window.localStorage.setItem(SAVED_QUESTIONS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSaveQuestion = (q: string) => {
    if (savedQuestions.includes(q)) return;
    persistQuestions([q, ...savedQuestions].slice(0, 30));
  };

  const handleRemoveQuestion = (q: string) => {
    persistQuestions(savedQuestions.filter((item) => item !== q));
  };

  const categoryMap = useMemo(() => {
    return new Map(archive.categories.map((c) => [c.id, c]));
  }, [archive.categories]);

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of archive.items) {
      counts[item.categoryId] = (counts[item.categoryId] ?? 0) + 1;
    }
    return counts;
  }, [archive.items]);

  const newBadgeDays = archive.meta.newBadgeDays ?? 7;

  const newItemIds = useMemo(() => {
    const set = new Set<string>();
    for (const item of archive.items) {
      if (isWithinNewWindow(item.addedAt, archive.meta.lastSyncedAt, newBadgeDays)) {
        set.add(item.id);
      }
    }
    return set;
  }, [archive.items, archive.meta.lastSyncedAt, newBadgeDays]);

  const needsReviewCount = useMemo(
    () => archive.items.filter((i) => i.needsReview).length,
    [archive.items]
  );

  const searchResult = useMemo(() => {
    const baseItems = archive.items.filter((item) => {
      if (selectedCategory !== "all" && item.categoryId !== selectedCategory) {
        return false;
      }
      if (onlyNew && !newItemIds.has(item.id)) {
        return false;
      }
      if (onlyNeedsReview && !item.needsReview) {
        return false;
      }
      return true;
    });

    return searchQaItems(baseItems, query);
  }, [archive.items, query, selectedCategory, onlyNew, onlyNeedsReview, newItemIds]);

  const filteredItems = useMemo(
    () => searchResult.matches.map((m) => m.item),
    [searchResult]
  );

  useEffect(() => {
    setVisibleCount(24);
  }, [query, selectedCategory, onlyNew, onlyNeedsReview]);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount]
  );

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleKeywordClick = (kw: string) => {
    setQuery(kw);
    if (kw) {
      setSelectedCategory("all");
      setOnlyNew(false);
      setOnlyNeedsReview(false);
    }
  };

  const handleReset = () => {
    setQuery("");
    setSelectedCategory("all");
    setOnlyNew(false);
    setOnlyNeedsReview(false);
  };

  const lastSyncedLabel = useMemo(
    () => formatSyncDateKst(archive.meta.lastSyncedAt),
    [archive.meta.lastSyncedAt]
  );

  const copyrightYears = useMemo(() => {
    const start = archive.meta.archiveStartYear;
    const latest = new Date(archive.meta.lastSyncedAt).getFullYear();
    return Number.isNaN(latest) || latest <= start ? `${start}` : `${start}–${latest}`;
  }, [archive.meta.archiveStartYear, archive.meta.lastSyncedAt]);

  return (
    <div className="flex min-h-screen flex-col">
      <SearchHero
        title={archive.meta.title}
        subtitle={archive.meta.subtitle}
        channelName={archive.meta.channelName}
        archiveStartYear={archive.meta.archiveStartYear}
        lastSyncedLabel={lastSyncedLabel}
        totalCount={archive.items.length}
        newCount={newItemIds.size}
        query={query}
        onQueryChange={setQuery}
        suggestedKeywords={rotatingKeywords}
        onKeywordClick={handleKeywordClick}
        onRefreshKeywords={rotateSuggestedKeywords}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <CategoryTabs
          categories={archive.categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          countsByCategory={countsByCategory}
          totalCount={archive.items.length}
        />

        {/* Result bar & quick filters */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-500">
          <div className="flex flex-col gap-1">
            <p>
              총 <strong className="font-semibold text-skysoft-700">{filteredItems.length}</strong>
              개의 문답
              {query.trim()
                ? searchResult.hasApproximateOnly
                  ? ` (“${query.trim()}”와 가장 가까운 관련 문답 순)`
                  : ` (“${query.trim()}” 검색 결과)`
                : ""}
            </p>
            {query.trim() && searchResult.extractedTerms.length >= 2 && (
              <p className="text-[11px] text-ink-400">
                추출된 핵심 키워드:{" "}
                <span className="font-medium text-skysoft-700">
                  {searchResult.extractedTerms.join(" · ")}
                </span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {newItemIds.size > 0 && (
              <button
                type="button"
                onClick={() => setOnlyNew((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  onlyNew
                    ? "border-skysoft-500 bg-skysoft-500 text-white"
                    : "border-skysoft-200 bg-white text-skysoft-700 hover:bg-skysoft-50"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                신규 추가됨만 ({newItemIds.size})
              </button>
            )}

            {isAdminMode && needsReviewCount > 0 && (
              <button
                type="button"
                onClick={() => setOnlyNeedsReview((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  onlyNeedsReview
                    ? "border-amber-500 bg-amber-500 text-white"
                    : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                }`}
              >
                <AlertCircle className="h-3 w-3" />
                검토 필요 ({needsReviewCount})
              </button>
            )}
          </div>
        </div>

        {/* Q&A Accordion List or Fallback */}
        {filteredItems.length === 0 ? (
          <FallbackNotice
            message={archive.meta.fallbackMessage}
            query={query}
            onReset={handleReset}
            onSaveQuestion={handleSaveQuestion}
          />
        ) : (
          <div className="space-y-3.5">
            {visibleItems.map((item) => (
              <QaAccordionCard
                key={item.id}
                item={item}
                category={categoryMap.get(item.categoryId)}
                isOpen={Boolean(openIds[item.id])}
                isNew={newItemIds.has(item.id)}
                showReviewBadge={isAdminMode}
                onToggle={() => toggleItem(item.id)}
                onKeywordClick={handleKeywordClick}
              />
            ))}

            {filteredItems.length > visibleCount && (
              <div className="pt-4 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 24)}
                  className="felt-pill-idle inline-flex items-center gap-2 rounded-full border border-cream-300 bg-cream-50 px-6 py-2.5 text-sm font-semibold text-ink-800 transition hover:-translate-y-0.5 hover:border-skysoft-300 hover:bg-cream-200/70"
                >
                  문답 더 보기 (남은 {filteredItems.length - visibleCount}개)
                </button>
              </div>
            )}
          </div>
        )}

        {/* Saved unrecorded questions (local browser note) */}
        {savedQuestions.length > 0 && (
          <aside className="mt-10 rounded-2xl border border-cream-300/80 bg-white/75 p-5 shadow-card">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-800">
              <Bookmark className="h-4 w-4 text-skysoft-500" />
              <span>앞으로 다룰 미기록 질문 메모 ({savedQuestions.length})</span>
            </div>
            <ul className="space-y-2">
              {savedQuestions.map((q) => (
                <li
                  key={q}
                  className="flex items-center justify-between gap-3 rounded-xl bg-cream-100/80 px-3.5 py-2 text-xs text-ink-700"
                >
                  <span>{q}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveQuestion(q)}
                    aria-label={`${q} 삭제`}
                    className="text-ink-400 transition hover:text-ink-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </main>

      <footer className="border-t border-dashed border-cream-300 bg-cream-200/45 pb-24 pt-8 text-center text-xs leading-relaxed text-ink-500 sm:pb-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <AppInstallPrompt />
          <p>{archive.meta.sourcePolicyNote}</p>
          <p className="mt-2 text-ink-400">
            © {copyrightYears} {archive.meta.channelName} · 아가페 조직신학 아카이브
          </p>
        </div>
      </footer>
    </div>
  );
}
