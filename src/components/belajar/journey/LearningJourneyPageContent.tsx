"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

import LoadStatus from "@/components/eksplorasi/LoadStatus";
import { useProfile } from "@/components/auth/LearnerAuthGuard";
import { useApiData } from "@/hooks/useApiData";
import { eksplorasiService } from "@/services/eksplorasi.service";
import type { LearningJourneyData } from "@/types/learningJourney";

import LearningJourneyContent from "./LearningJourneyContent";

interface LearningJourneyPageContentProps {
  topicId: string;
}

export default function LearningJourneyPageContent({ topicId }: LearningJourneyPageContentProps) {
  const router = useRouter();
  const { educationLevel } = useProfile();
  const load = useCallback(
    async (signal: AbortSignal) => {
      const [topics, materials] = await Promise.all([
        eksplorasiService.getTopics(educationLevel ?? "SMA", signal),
        eksplorasiService.getMaterials(topicId, signal),
      ]);

      return {
        topic: topics.find((item) => String(item.id) === String(topicId)),
        materials,
      };
    },
    [educationLevel, topicId],
  );
  const { data, failed, retry } = useApiData(load);

  if (!data) return <LoadStatus label="learning journey" retry={failed ? retry : undefined} />;

  if (!data.topic) {
    return (
      <div role="alert" className="flex min-h-[200px] items-center justify-center text-center text-text-paragraph-75">
        Topik pembelajaran tidak ditemukan atau belum tersedia.
      </div>
    );
  }

  const topic = data.topic;
  const completedMaterials = Math.min(topic.progress?.finished ?? 0, data.materials.length);
  const journeyData: LearningJourneyData = {
    sectionId: topicId,
    sections:
      data.materials.length > 0
        ? [
            {
              id: topicId,
              section: `Topik ${topic.number}`,
              title: topic.title,
              nodes: data.materials.map((material, index) => ({
                id: material.id,
                number: material.number,
                topicNumber: topic.number,
                title: material.title,
                description: material.description ?? undefined,
                status: index < completedMaterials ? "completed" : index === completedMaterials ? "current" : "locked",
              })),
            },
          ]
        : [],
  };

  return (
    <LearningJourneyContent
      key={topicId}
      data={journeyData}
      onNodeClick={(lessonId) => {
        router.push(`/belajar/${encodeURIComponent(topicId)}/quiz/${encodeURIComponent(String(lessonId))}`);
      }}
    />
  );
}
