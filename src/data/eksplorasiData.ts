import type { TopicItem } from "@/lib/api";
import { progressPercent } from "@/lib/progress";

type Progress = { finished: number; total: number };

export interface ExplorationTopic extends TopicItem {
  coverAsset: { storagePath: string } | null;
  progress?: Progress;
}

export interface ExplorationMaterial {
  id: string;
  topicId: string;
  number: number;
  title: string;
  description: string | null;
  status: string;
  publishedTestCount?: number;
  progress?: Progress;
}

export function topicProgress(topic: ExplorationTopic) {
  return progressPercent(topic.progress?.finished ?? 0, topic.progress?.total ?? topic.publishedMaterialCount);
}

export const moduleBackgrounds = [
  "linear-gradient(135deg, #D7F5FF, #8BCBFA)",
  "linear-gradient(135deg, #E0F5ED, #70C6B5)",
  "linear-gradient(135deg, #FCE8DD, #F4A77C)",
  "linear-gradient(135deg, #DFEAFE, #789DEB)",
  "linear-gradient(135deg, #E9E2FF, #A993E8)",
  "linear-gradient(135deg, #FFF2D7, #F4C66D)",
  "linear-gradient(135deg, #F9DDEC, #D992C2)",
];
