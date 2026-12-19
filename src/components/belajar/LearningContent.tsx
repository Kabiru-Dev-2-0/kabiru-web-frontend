"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

import LearningModuleHeader from "./LearningModuleHeader";
import LearningMaterialCard from "./LearningMaterialCard";

import { useProfile } from "@/components/auth/LearnerAuthGuard";
import LoadStatus from "@/components/eksplorasi/LoadStatus";
import { useApiData } from "@/hooks/useApiData";
import { topicProgress } from "@/data/eksplorasiData";
import { eksplorasiService } from "@/services/eksplorasi.service";

export default function LearningContent() {
  const router = useRouter();
  const { educationLevel } = useProfile();
  const load = useCallback(
    (signal: AbortSignal) => eksplorasiService.getTopics(educationLevel ?? "SMA", signal),
    [educationLevel],
  );
  const { data: topics, failed, retry } = useApiData(load);

  const handleMaterialAction = (id: string | number) => {
    const topic = topics?.find((item) => String(item.id) === String(id));

    if (!topic) return;

    router.push(`/belajar/${encodeURIComponent(topic.id)}#journey-section-${encodeURIComponent(topic.id)}`);
  };

  if (!topics) return <LoadStatus label="topik pembelajaran" retry={failed ? retry : undefined} />;

  const completedTopics = topics.filter((topic) => {
    const finished = topic.progress?.finished ?? 0;
    const total = topic.progress?.total ?? topic.publishedMaterialCount;
    return total > 0 && finished >= total;
  }).length;
  const overallProgress = topics.length > 0 ? Math.round((completedTopics / topics.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <LearningModuleHeader
        moduleNumber={1}
        title="Daftar Topik Pembelajaran"
        progress={overallProgress}
        completedMaterials={completedTopics}
        totalMaterials={topics.length}
        onBack={() => router.back()}
        onChangeModule={() => {
          console.log("Ganti modul");
        }}
      />

      <div className="space-y-4">
        {topics.length === 0 ? (
          <p className="py-8 text-center text-text-paragraph-75">Belum ada topik pembelajaran untuk jenjangmu.</p>
        ) : (
          topics.map((topic) => {
            const finished = topic.progress?.finished ?? 0;
            const total = topic.progress?.total ?? topic.publishedMaterialCount;

            return (
              <LearningMaterialCard
                key={topic.id}
                data={{
                  id: topic.id,
                  sectionId: topic.id,
                  section: `Topik ${topic.number}`,
                  title: topic.title,
                  completed: total > 0 && finished >= total,
                  progress: topicProgress(topic),
                  currentStep: finished,
                  totalSteps: total,
                }}
                onAction={handleMaterialAction}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
