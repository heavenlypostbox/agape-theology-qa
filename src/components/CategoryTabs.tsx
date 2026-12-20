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
      {/* Row 1: 전체 (1개) */}
      <div className="mb-2.5 flex justify-center">
        <button
          type="button"
          onClick={() => onSelectCategory("all")}
          className={`inline-flex items-center gap-2 rounded-full border px-6 py-2 text-sm font-bold transition duration-150 hover:-translate-y-0.5 ${
            selectedCategory === "all"
              ? "felt-pill-active border-skysoft-600 bg-skysoft-600 text-cream-50"
              : "felt-pill-idle border-[#C9B397] bg-[#EFE3D0] text-ink-900 hover:bg-[#E6D5BC]"
          }`}
        >
          <span>전체 보기</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              selectedCategory === "all"
                ? "bg-white/20 text-cream-50"
                : "bg-white/70 text-ink-700"
            }`}
          >
            {totalCount}
          </span>
        </button>
      </div>

      {/* Rows 2 & 3: 8대 조직신학 (4개 + 4개, 모바일에서도 한눈에 잘림 없이) */}
      <div className="mx-auto grid max-w-2xl grid-cols-4 gap-1.5 sm:gap-2.5">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const count = countsByCategory[cat.id] ?? 0;
          const theme = FELT_CATEGORY_STYLES[cat.id];
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl border px-1.5 py-2.5 text-center transition duration-150 hover:-translate-y-0.5 sm:flex-row sm:gap-1.5 sm:rounded-full sm:px-3 sm:py-2 ${
                isSelected
                  ? `felt-pill-active ${theme.pillActive}`
                  : `felt-pill-idle ${theme.pillIdle}`
              }`}
            >
              <span className="inline-flex items-center gap-1 whitespace-nowrap text-[13px] font-bold sm:text-sm">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full sm:h-2 sm:w-2 ${
                    isSelected ? "bg-cream-50/90" : theme.dot
                  }`}
                />
                <span>{cat.nameKo}</span>
              </span>
              <span
                className={`text-[11px] font-semibold sm:text-xs ${
                  isSelected ? "text-cream-100/90" : "opacity-75"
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
