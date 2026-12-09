"use client";

import type { KeyboardEvent } from "react";
import type { PracticeCategoryId, PracticeTabsProps } from "@/types/practice";

export default function PracticeTabs({ categories, activeCategory, onCategoryChange }: PracticeTabsProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentCategory: PracticeCategoryId) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") {
      return;
    }

    event.preventDefault();

    const currentIndex = categories.findIndex((item) => item.id === currentCategory);

    const direction = event.key === "ArrowRight" ? 1 : -1;

    const nextIndex = (currentIndex + direction + categories.length) % categories.length;

    const nextCategory = categories[nextIndex];

    onCategoryChange(nextCategory.id);

    document.getElementById(`practice-tab-${nextCategory.id}`)?.focus();
  };

  return (
    <div role="tablist" aria-label="Kategori materi" className="mt-3 flex w-fit flex-wrap gap-3 rounded-xl border-2 border-[#E4E4E7] bg-white p-2">
      {categories.map((category) => {
        const isActive = activeCategory === category.id;

        return (
          <button
            key={category.id}
            id={`practice-tab-${category.id}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`practice-panel-${category.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onCategoryChange(category.id)}
            onKeyDown={(event) => handleKeyDown(event, category.id)}
            className={[
              "rounded-xl px-4 py-2.5 text-base font-medium transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#277BC0]",
              isActive ? "bg-[#277BC0] text-white" : "text-[#888E9B] hover:bg-[#F0F1F3] hover:text-[#3A3F48]",
            ].join(" ")}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
