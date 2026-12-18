"use client";

import type { CategoryId, TheologyCategory } from "@/types/theology";

interface CategoryTabsProps {
  categories: TheologyCategory[];
  selectedCategory: CategoryId | "all";
  onSelectCategory: (id: CategoryId | "all") => void;
  countsByCategory: Record<string, number>;
  totalCount: number;
}

export default function CategoryTabs({
  categories,
  selectedCategory,
  onSelectCategory,
  countsByCategory,
  totalCount,
}: CategoryTabsProps) {
  const activeMeta =
    selectedCategory === "all"
      ? null
      : categories.find((c) => c.id === selectedCategory) ?? null;

  return (
    <section aria-label="조직신학 8대 카테고리" className="mb-6">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center sm:overflow-visible sm:pb-0">
        <button
          type="button"
          onClick={() => onSelectCategory("all")}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
            selectedCategory === "all"
              ? "bg-skysoft-600 text-white shadow-sm"
              : "border border-skysoft-200/90 bg-white text-ink-700 hover:border-skysoft-300 hover:bg-skysoft-50"
          }`}
        >
          전체
          <span
            className={`ml-1.5 text-xs ${
              selectedCategory === "all" ? "text-skysoft-100" : "text-ink-400"
            }`}
          >
            {totalCount}
          </span>
        </button>

        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const count = countsByCategory[cat.id] ?? 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                isSelected
                  ? "bg-skysoft-600 text-white shadow-sm"
                  : "border border-skysoft-200/90 bg-white text-ink-700 hover:border-skysoft-300 hover:bg-skysoft-50"
              }`}
            >
              <span>
                {cat.order}. {cat.nameKo}
              </span>
              <span
                className={`ml-1.5 text-xs ${
                  isSelected ? "text-skysoft-100" : "text-ink-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected category description strip */}
      {activeMeta && (
        <div className="mt-4 rounded-2xl border border-skysoft-200/70 bg-white/80 px-5 py-3.5 text-center shadow-card">
          <p className="text-sm font-semibold text-skysoft-800 sm:text-base">
            {activeMeta.nameKo}{" "}
            <span className="font-normal text-ink-400">
              ({activeMeta.nameEn})
            </span>
          </p>
          <p className="mt-0.5 text-xs text-ink-600 sm:text-sm">
            {activeMeta.description}
          </p>
        </div>
      )}
    </section>
  );
}
