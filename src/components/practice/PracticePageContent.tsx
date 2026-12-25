"use client";

import { useCallback, useMemo, useState } from "react";

import { useProfile } from "@/components/auth/LearnerAuthGuard";
import LoadStatus from "@/components/eksplorasi/LoadStatus";
import { useApiData } from "@/hooks/useApiData";
import { progressPercent } from "@/lib/progress";
import { normalizeEducationLevel, practiceService, type PracticeMaterialItem } from "@/services/practice.service";
import type { ExplorationTopic } from "@/data/eksplorasiData";
import type {
  PracticeAlgorithmTopic,
  PracticeCategory,
  PracticeCategoryId,
  PracticeProgrammingLanguage,
  ProgrammingLanguageIconKey,
} from "@/types/practice";
import PracticeHeader from "./PracticeHeader";
import PracticeTabs from "./PracticeTabs";
import PracticeAlgorithmList from "./PracticeAlgorithmList";
import PracticeLanguageList from "./PracticeLanguageList";

const DEFAULT_PRACTICE_CATEGORIES: PracticeCategory[] = [
  {
    id: "algoritma",
    label: "Algoritma",
    title: "Pilih topik materi",
    description:
      "Materi disusun berurutan dari dasar hingga tingkat lanjut. Selesaikan setiap topik untuk membuka materi berikutnya.",
  },
  {
    id: "pemrograman",
    label: "Pemrograman",
    title: "Bahasa Pemrograman",
    description:
      "Pilih bahasa yang ingin kamu pelajari, mulai dari dasar sampai membuat program sendiri.",
  },
];

function routeCategoryForText(text: string): PracticeCategoryId {
  return /pemrograman|programming|python|javascript|\bjs\b|\bphp\b/i.test(text)
    ? "pemrograman"
    : "algoritma";
}

function detectProgrammingIcon(materialTitle: string, topicTitle?: string): ProgrammingLanguageIconKey {
  const combined = `${materialTitle} ${topicTitle ?? ""}`.toLowerCase();
  if (combined.includes("javascript") || /\bjs\b/.test(combined)) return "javascript";
  if (/\bphp\b/.test(combined)) return "php";
  return "python";
}

function toAlgorithmTopic(
  material: PracticeMaterialItem,
  topic: ExplorationTopic | undefined,
  index: number,
  category: PracticeCategoryId,
): PracticeAlgorithmTopic {
  return {
    id: material.id,
    order: index + 1,
    title: material.title,
    description: material.description ?? topic?.title ?? "Materi latihan",
    category,
  };
}

function toProgrammingLanguage(
  material: PracticeMaterialItem,
  topic: ExplorationTopic | undefined,
): PracticeProgrammingLanguage {
  const completedMaterials = material.progress?.finished ?? 0;
  const totalMaterials =
    material.progress?.total ??
    material.practiceCount ??
    material.publishedTestCount ??
    0;
  const progress = progressPercent(completedMaterials, totalMaterials);
  const isCompleted = totalMaterials > 0 && completedMaterials >= totalMaterials;
  const status = completedMaterials > 0 ? "in-progress" : "not-started";
  const statusLabel = isCompleted
    ? "Selesai"
    : completedMaterials > 0
      ? "Dalam proses"
      : "Belum dimulai";

  return {
    id: material.id,
    name: material.title,
    icon: detectProgrammingIcon(material.title, topic?.title),
    status,
    statusLabel,
    progress,
    completedMaterials,
    totalMaterials,
  };
}

export default function PracticePageContent() {
  const { educationLevel } = useProfile();
  const level = normalizeEducationLevel(educationLevel);
  const [selectedTabId, setSelectedTabId] = useState("");

  const loadSubjects = useCallback(
    (signal: AbortSignal) => practiceService.getSubjects(level, signal),
    [level],
  );
  const { data: subjects, failed: subjectsFailed, retry: retrySubjects } = useApiData(loadSubjects);

  const hasExplicitSubjectTabs = useMemo(
    () =>
      Boolean(
        subjects &&
          subjects.some((subject) => /algoritma/i.test(subject.name)) &&
          subjects.some((subject) => /pemrograman|programming/i.test(subject.name)),
      ),
    [subjects],
  );

  const categories: PracticeCategory[] = useMemo(() => {
    if (!subjects) return [];
    if (!hasExplicitSubjectTabs) return DEFAULT_PRACTICE_CATEGORIES;

    return subjects.map((subject) => {
      const cat = routeCategoryForText(subject.name);
      return {
        id: subject.id,
        label: subject.name,
        title: subject.name,
        description:
          cat === "pemrograman"
            ? "Pilih bahasa yang ingin kamu pelajari, mulai dari dasar sampai membuat program sendiri."
            : "Materi disusun berurutan dari dasar hingga tingkat lanjut. Selesaikan setiap topik untuk membuka materi berikutnya.",
      };
    });
  }, [hasExplicitSubjectTabs, subjects]);

  const activeCategoryObj =
    categories.find((category) => category.id === selectedTabId) ?? categories[0];
  const activeSubjectId = hasExplicitSubjectTabs ? activeCategoryObj?.id : undefined;

  const hasSubjects = Boolean(subjects && subjects.length > 0);
  const loadSubjectContent = useCallback(
    (signal: AbortSignal) => practiceService.getSubjectPractice(level, activeSubjectId, signal),
    [activeSubjectId, level],
  );
  const { data: subjectContent, failed: contentFailed, retry: retryContent } = useApiData(
    hasSubjects ? loadSubjectContent : null,
  );

  if (!subjects) {
    return <LoadStatus label="daftar subject Practice" retry={subjectsFailed ? retrySubjects : undefined} />;
  }

  if (subjects.length === 0) {
    return (
      <p role="status" className="py-12 text-center text-[#71717A]">
        Belum ada subject Practice untuk jenjang ini.
      </p>
    );
  }

  if (!activeCategoryObj) return null;

  const activeCategory = activeCategoryObj.id;
  const routeCategory: PracticeCategoryId = hasExplicitSubjectTabs
    ? routeCategoryForText(activeCategoryObj.label)
    : (activeCategory as PracticeCategoryId);

  const topicMap = new Map(
    (subjectContent?.topics ?? []).map((topic) => [topic.id, topic]),
  );

  const filteredMaterials = (subjectContent?.materials ?? []).filter((material) => {
    if (hasExplicitSubjectTabs) return true;
    const topic = topicMap.get(material.topicId);
    const materialCategory = routeCategoryForText(
      `${material.title} ${topic?.title ?? ""} ${topic?.subjectName ?? ""}`,
    );
    return materialCategory === routeCategory;
  });

  const algorithmItems = filteredMaterials.map((material, index) =>
    toAlgorithmTopic(material, topicMap.get(material.topicId), index, routeCategory),
  );

  const programmingItems = filteredMaterials.map((material) =>
    toProgrammingLanguage(material, topicMap.get(material.topicId)),
  );

  const hasItems = filteredMaterials.length > 0;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {/* Header dan Tab */}
      <div>
        <PracticeHeader title={activeCategoryObj.title} description={activeCategoryObj.description} />

        <PracticeTabs categories={categories} activeCategory={activeCategory} onCategoryChange={setSelectedTabId} />
      </div>

      <section
        id={`practice-panel-${activeCategory}`}
        role="tabpanel"
        aria-labelledby={`practice-tab-${activeCategory}`}
        tabIndex={0}
        className="min-w-0"
      >
        {!subjectContent ? (
          <LoadStatus label={`materi Practice ${activeCategoryObj.label}`} retry={contentFailed ? retryContent : undefined} />
        ) : !hasItems ? (
          <p role="status" className="py-12 text-center text-[#71717A]">
            Belum ada materi latihan untuk kategori {activeCategoryObj.label}.
          </p>
        ) : routeCategory === "pemrograman" ? (
          <PracticeLanguageList languages={programmingItems} />
        ) : (
          <PracticeAlgorithmList topics={algorithmItems} />
        )}
      </section>
    </div>
  );
}
