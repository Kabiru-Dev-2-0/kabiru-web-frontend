"use client";

import { useCallback, useState } from "react";

import { useProfile } from "@/components/auth/LearnerAuthGuard";
import LoadStatus from "@/components/eksplorasi/LoadStatus";
import { useApiData } from "@/hooks/useApiData";
import { practiceService } from "@/services/practice.service";
import type { PracticeLessonCategory } from "@/types/practiceLesson";
import PracticeHeader from "./PracticeHeader";
import PracticeTabs from "./PracticeTabs";
import PracticeAlgorithmList from "./PracticeAlgorithmList";

function routeCategoryForSubject(name: string): PracticeLessonCategory {
  return /pemrograman|programming/i.test(name) ? "pemrograman" : "algoritma";
}

export default function PracticePageContent() {
  const { educationLevel } = useProfile();
  const level = educationLevel ?? "SMA";
  const [activeSubjectId, setActiveSubjectId] = useState("");

  const loadSubjects = useCallback((signal: AbortSignal) => practiceService.getSubjects(level, signal), [level]);
  const { data: subjects, failed: subjectsFailed, retry: retrySubjects } = useApiData(loadSubjects);
  const activeSubject = subjects?.find((subject) => subject.id === activeSubjectId) ?? subjects?.[0];
  const categories =
    subjects?.map((subject) => ({
      id: subject.id,
      label: subject.name,
      title: subject.name,
      description: "Pilih materi praktik yang ingin kamu pelajari.",
    })) ?? [];

  const loadSubjectContent = useCallback(
    (signal: AbortSignal) => (activeSubject ? practiceService.getSubjectPractice(level, activeSubject.id, signal) : Promise.resolve(null)),
    [activeSubject, level],
  );
  const { data: subjectContent, failed: contentFailed, retry: retryContent } = useApiData(loadSubjectContent);

  if (!subjects) return <LoadStatus label="daftar subject Practice" retry={subjectsFailed ? retrySubjects : undefined} />;

  if (subjects.length === 0) {
    return <p role="status" className="py-12 text-center text-[#71717A]">Belum ada subject Practice untuk jenjang ini.</p>;
  }

  if (!activeSubject) return null;

  const activeCategory = activeSubject.id;
  const routeCategory = routeCategoryForSubject(activeSubject.name);
  const materials =
    subjectContent?.materials.map((material) => ({
      id: material.id,
      order: material.number,
      title: material.title,
      description:
        material.description ??
        subjectContent.topics.find((topic) => topic.id === material.topicId)?.title ??
        "Materi latihan",
      category: routeCategory,
    })) ?? [];

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Header dan Tab */}
      <div>
        <PracticeHeader title={activeSubject.name} description="Pilih materi praktik yang ingin kamu pelajari." />

        <PracticeTabs categories={categories} activeCategory={activeCategory} onCategoryChange={setActiveSubjectId} />
      </div>

      <section id={`practice-panel-${activeCategory}`} role="tabpanel" aria-labelledby={`practice-tab-${activeCategory}`} tabIndex={0} className="min-w-0">
        {!subjectContent ? (
          <LoadStatus label={`materi Practice ${activeSubject.name}`} retry={contentFailed ? retryContent : undefined} />
        ) : materials.length > 0 ? (
          <PracticeAlgorithmList topics={materials} />
        ) : (
          <p role="status" className="py-12 text-center text-[#71717A]">Belum ada materi latihan untuk subject ini.</p>
        )}
      </section>
    </div>
  );
}
