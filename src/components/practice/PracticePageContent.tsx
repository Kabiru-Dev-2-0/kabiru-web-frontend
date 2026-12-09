"use client";

import { useState } from "react";

import PracticeHeader from "./PracticeHeader";
import PracticeTabs from "./PracticeTabs";
import PracticeAlgorithmList from "./PracticeAlgorithmList";
import PracticeLanguageList from "./PracticeLanguageList";

import type { PracticeCategoryId, PracticePageContentProps } from "@/types/practice";

export default function PracticePageContent({ data }: PracticePageContentProps) {
  const [activeCategory, setActiveCategory] = useState<PracticeCategoryId>("algoritma");

  const activeCategoryData = data.categories.find((category) => category.id === activeCategory);

  if (!activeCategoryData) {
    return null;
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Header dan Tab */}
      <div>
        <PracticeHeader title={activeCategoryData.title} description={activeCategoryData.description} />

        <PracticeTabs categories={data.categories} activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
      </div>

      {/* Panel Algoritma */}
      <section id="practice-panel-algoritma" role="tabpanel" aria-labelledby="practice-tab-algoritma" tabIndex={0} className={activeCategory === "algoritma" ? "min-w-0" : "hidden"}>
        <PracticeAlgorithmList topics={data.algorithmTopics} />
      </section>

      {/* Panel Pemrograman */}
      <section id="practice-panel-pemrograman" role="tabpanel" aria-labelledby="practice-tab-pemrograman" tabIndex={0} className={activeCategory === "pemrograman" ? "min-w-0" : "hidden"}>
        <PracticeLanguageList languages={data.programmingLanguages} />
      </section>
    </div>
  );
}
