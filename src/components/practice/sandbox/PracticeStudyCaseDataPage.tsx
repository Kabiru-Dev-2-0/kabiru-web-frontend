"use client";

import { useCallback } from "react";
import Link from "next/link";

import LoadStatus from "@/components/eksplorasi/LoadStatus";
import { useApiData } from "@/hooks/useApiData";
import { practiceService } from "@/services/practice.service";
import type { StudyCaseCategory } from "@/types/practiceStudyCase";

import PracticeSandbox from "./PracticeSandbox";

interface PracticeStudyCaseDataPageProps {
  category: StudyCaseCategory;
  itemId: string;
}

export default function PracticeStudyCaseDataPage({ category, itemId }: PracticeStudyCaseDataPageProps) {
  const load = useCallback(
    (signal: AbortSignal) => practiceService.getContent(category, itemId, signal),
    [category, itemId],
  );
  const { data, failed, retry } = useApiData(load);

  if (!data) return <LoadStatus label="header dan soal studi kasus" retry={failed ? retry : undefined} />;

  if (!data.studyCase) {
    return (
      <section role="status" className="mx-auto flex min-h-64 max-w-3xl flex-col items-center justify-center gap-4 px-5 text-center text-[#71717A]">
        <p>Belum ada soal studi kasus yang tersedia untuk materi ini.</p>
        <Link href={`/practice/${category}/${encodeURIComponent(itemId)}`} className="font-semibold text-primary-default hover:underline">
          Kembali ke materi
        </Link>
      </section>
    );
  }

  return <PracticeSandbox studyCase={data.studyCase} />;
}
