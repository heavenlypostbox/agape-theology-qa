"use client";

import { FELT_CATEGORY_STYLES } from "@/lib/categoryTheme";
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

  const activeStyle = activeMeta ? FELT_CATEGORY_STYLES[activeMeta.id] : null;

  return (
    <section aria-label="조직신학 8대 카테고리" className="mb-6">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center sm:overflow-visible sm:pb-0">
        <button
          type="button"
          onClick={() => onSelectCategory("all")}
          className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition duration-150 hover:-translate-y-0.5 ${
            selectedCategory === "all"
              ? "felt-pill-active border-skysoft-600 bg-skysoft-600 text-cream-50"
              : "felt-pill-idle border-cream-300 bg-cream-50/95 text-ink-700 hover:bg-cream-200/70"
          }`}
        >
          전체
          <span
            className={`ml-1.5 text-xs ${
              selectedCategory === "all" ? "text-cream-200" : "text-ink-400"
            }`}
          >
            {totalCount}
          </span>
        </button>

        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const count = countsByCategory[cat.id] ?? 0;
          const theme = FELT_CATEGORY_STYLES[cat.id];
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition duration-150 hover:-translate-y-0.5 ${
                isSelected
                  ? `felt-pill-active ${theme.pillActive}`
                  : `felt-pill-idle ${theme.pillIdle}`
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  isSelected ? "bg-cream-50/90" : theme.dot
                }`}
              />
              <span>
                {cat.order}. {cat.nameKo}
              </span>
              <span
                className={`text-xs ${
                  isSelected ? "text-cream-100/90" : "opacity-65"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected category description felt note */}
      {activeMeta && activeStyle && (
        <div className="felt-card felt-stitch-inner mt-4 rounded-2xl border border-cream-300/90 px-5 py-4 text-center">
          <p className="inline-flex items-center gap-2 text-sm font-bold text-ink-900 sm:text-base">
            <span className={`h-2.5 w-2.5 rounded-full ${activeStyle.dot}`} />
            {activeMeta.nameKo}{" "}
            <span className="font-medium text-ink-400">
              ({activeMeta.nameEn})
            </span>
          </p>
          <p className="mt-1 text-xs text-ink-600 sm:text-sm">
            {activeMeta.description}
          </p>
        </div>
      )}
    </section>
  );
}
