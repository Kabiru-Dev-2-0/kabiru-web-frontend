"use client";

import { createContext, useCallback, useContext } from "react";
import { useProfile } from "@/components/auth/LearnerAuthGuard";
import { useApiData } from "@/hooks/useApiData";
import { eksplorasiService } from "@/services/eksplorasi.service";
import type { ExplorationTopic } from "@/data/eksplorasiData";
import LoadStatus from "./LoadStatus";

const TopicContext = createContext<ExplorationTopic[]>([]);

export function useTopics() {
  return useContext(TopicContext);
}

// The gateway exposes topic metadata through the level-specific list only.
export default function TopicProvider({ children }: { children: React.ReactNode }) {
  const { educationLevel } = useProfile();
  const load = useCallback(
    (signal: AbortSignal) => eksplorasiService.getTopics(educationLevel ?? "SMA", signal),
    [educationLevel],
  );
  const { data, failed, retry } = useApiData(load);
  if (!data) return <LoadStatus label="daftar modul" retry={failed ? retry : undefined} />;
  return <TopicContext.Provider value={data}>{children}</TopicContext.Provider>;
}
