"use client";

import { useCallback } from "react";
import Link from "next/link";

import LoadStatus from "@/components/eksplorasi/LoadStatus";
import { useApiData } from "@/hooks/useApiData";
import { practiceService } from "@/services/practice.service";
import type { PracticeLessonCategory } from "@/types/practiceLesson";

import PracticeLessonPage from "./PracticeLessonPage";

interface PracticeLessonDataPageProps {
  category: PracticeLessonCategory;
  itemId: string;
}

export default function PracticeLessonDataPage({ category, itemId }: PracticeLessonDataPageProps) {
  const load = useCallback(
    (signal: AbortSignal) => practiceService.getContent(category, itemId, signal),
    [category, itemId],
  );
  const { data, failed, retry } = useApiData(load);

  if (!data) return <LoadStatus label="detail materi Practice" retry={failed ? retry : undefined} />;

  if (!data.lesson) {
    return (
      <section role="status" className="mx-auto flex min-h-64 max-w-3xl flex-col items-center justify-center gap-4 text-center text-[#71717A]">
        <p>Belum ada detail materi yang tersedia untuk pilihan ini.</p>
        <Link href="/practice" className="font-semibold text-primary-default hover:underline">
          Kembali ke Practice
        </Link>
      </section>
    );
  }

  return <PracticeLessonPage key={data.lesson.id} lesson={data.lesson} />;
}
