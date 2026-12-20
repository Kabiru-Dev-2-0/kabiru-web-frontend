"use client";

import { useCallback, useSyncExternalStore } from "react";

import ResultFeedbackCard from "./ResultFeedbackCard";
import ResultRadarChart from "./ResultRadarChart";
import ResultMetricList from "./ResultMetricList";
import ResultActions from "./ResultActions";

import type { PracticeStudyCaseResultPageProps, StoredPracticeStudyCaseResult } from "@/types/practiceStudyCaseResult";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStoredResult(value: unknown, category: string, itemId: string): value is StoredPracticeStudyCaseResult {
  if (!isRecord(value) || value.category !== category || value.itemId !== itemId) return false;
  if (
    typeof value.level !== "string" ||
    typeof value.score !== "number" ||
    typeof value.rating !== "string" ||
    typeof value.feedback !== "string" ||
    typeof value.submittedAt !== "string" ||
    !Array.isArray(value.completedQuestionIds) ||
    !value.completedQuestionIds.every((id) => typeof id === "string") ||
    !Array.isArray(value.criteria)
  ) {
    return false;
  }

  return value.criteria.every(
    (criterion) =>
      isRecord(criterion) &&
      typeof criterion.id === "string" &&
      typeof criterion.label === "string" &&
      typeof criterion.chartLabel === "string" &&
      typeof criterion.score === "number",
  );
}

export default function PracticeStudyCaseResultPage({ category, itemId }: PracticeStudyCaseResultPageProps) {
  const storageKey = `kabiru:practice-study-case-result:${category}:${itemId}`;
  const subscribe = useCallback((onStoreChange: () => void) => {
    window.addEventListener("storage", onStoreChange);
    return () => window.removeEventListener("storage", onStoreChange);
  }, []);
  const getSnapshot = useCallback(() => {
    try {
      return window.sessionStorage.getItem(storageKey) ?? "";
    } catch {
      return "__session_storage_unavailable__";
    }
  }, [storageKey]);
  const storedValue = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const reviewHref = `/practice/${category}/${encodeURIComponent(itemId)}`;
  const continueHref = "/practice";
  let result: StoredPracticeStudyCaseResult | null = null;
  let loadError: string | null = null;

  if (storedValue === "") {
    loadError = "Hasil penilaian tidak ditemukan. Silakan submit studi kasus terlebih dahulu.";
  } else if (storedValue === "__session_storage_unavailable__") {
    loadError = "Hasil penilaian tidak dapat dibaca dari sesi browser ini.";
  } else if (storedValue !== null) {
    try {
      const parsedValue: unknown = JSON.parse(storedValue);
      if (isStoredResult(parsedValue, category, itemId)) {
        result = parsedValue;
      } else {
        loadError = "Format hasil penilaian tidak valid.";
      }
    } catch {
      loadError = "Format hasil penilaian tidak valid.";
    }
  }

  if (loadError) {
    return (
      <main className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center gap-8 px-4 text-center">
        <p role="alert" className="text-lg text-[#3F3F46]">{loadError}</p>
        <ResultActions reviewHref={reviewHref} continueHref={continueHref} />
      </main>
    );
  }

  if (!result) {
    return <div role="status" className="flex min-h-[50vh] items-center justify-center text-[#71717A]">Memuat hasil penilaian...</div>;
  }

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-14 pt-[58px] text-center">
      {/* Level */}
      <span className="inline-block min-w-[136px] rounded-[34px] bg-[#E9F2F9] px-5 font-['Sora',sans-serif] text-base font-semibold leading-7 text-[#3674B5]">Level {result.level}</span>

      {/* Nilai Utama */}
      <h1 className="mt-[13px] font-['Encode_Sans',sans-serif] text-[44px] font-extrabold leading-[1.15] text-[#3674B5] md:text-[54px] md:leading-[68px]">{result.score}</h1>

      {/* Predikat */}
      <h2 className="mt-6 font-['Encode_Sans',sans-serif] text-[26px] font-semibold leading-10 text-[#27272A] md:text-[32px]">{result.rating}</h2>

      {/* Feedback */}
      <ResultFeedbackCard feedback={result.feedback} />

      {/* Hasil Penilaian */}
      <section aria-label="Rincian penilaian" className="mx-auto mt-[52px] flex min-h-[325px] w-full max-w-[1229px] flex-col items-center gap-8 lg:flex-row lg:gap-0">
        {/* Radar Chart */}
        <div className="mx-auto flex w-full max-w-[300px] flex-none items-center justify-center lg:ml-[136px] lg:w-[246px] lg:max-w-none">
          <ResultRadarChart criteria={result.criteria} />
        </div>

        {/* Metric List */}
        <div className="w-full lg:ml-auto lg:w-[653px]">
          <ResultMetricList criteria={result.criteria} />
        </div>
      </section>

      {/* Action Buttons */}
      <ResultActions reviewHref={reviewHref} continueHref={continueHref} />
    </main>
  );
}
