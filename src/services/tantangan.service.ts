import { apiRequest } from "@/lib/api/client";
import API_ROUTES from "@/lib/api/route";
import { normalizeEducationLevel } from "@/services/practice.service";
import type { Jenjang } from "@/types/auth";
import type { StudentProfile } from "@/types/studentProfile";
import type {
  TantanganMission,
  TantanganMissionType,
  TantanganStage,
  TantanganStageKey,
} from "@/types/tantangan";

export type ChallengeTypeDto = "streak" | "total_exp" | "test_count" | "topic_completion";

export interface ChallengeBadgeItem {
  id: string;
  code: string;
  name: string;
  description: string | null;
  targetValue: number | null;
}

export interface ChallengeTierItem {
  id: string;
  tier: TantanganStageKey;
  threshold: number;
  rewardExp: number;
  badge: ChallengeBadgeItem | null;
}

export interface ChallengeCatalogItem {
  id: string;
  code: string;
  type: ChallengeTypeDto;
  educationLevelCode: string | null;
  title: string;
  description: string | null;
  period: string | null;
  gameModuleVersionId: string | null;
  maxScore: number | null;
  isActive: boolean;
  tiers: ChallengeTierItem[];
}

const STAGE_DEFINITIONS: ReadonlyArray<{ key: TantanganStageKey; label: string }> = [
  { key: "bronze", label: "Tahap 1" },
  { key: "silver", label: "Tahap 2" },
  { key: "gold", label: "Tahap 3" },
];

const CHALLENGE_TYPES: ReadonlySet<string> = new Set([
  "streak",
  "total_exp",
  "test_count",
  "topic_completion",
]);

const TIER_KEYS: ReadonlySet<string> = new Set(["bronze", "silver", "gold"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isChallengeBadgeItem(value: unknown): value is ChallengeBadgeItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.code === "string" &&
    typeof value.name === "string" &&
    (typeof value.description === "string" || value.description === null) &&
    (typeof value.targetValue === "number" || value.targetValue === null)
  );
}

function isChallengeTierItem(value: unknown): value is ChallengeTierItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.tier === "string" &&
    TIER_KEYS.has(value.tier) &&
    typeof value.threshold === "number" &&
    typeof value.rewardExp === "number" &&
    (value.badge === null || isChallengeBadgeItem(value.badge))
  );
}

function isChallengeCatalogItem(value: unknown): value is ChallengeCatalogItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.code === "string" &&
    typeof value.type === "string" &&
    CHALLENGE_TYPES.has(value.type) &&
    typeof value.title === "string" &&
    typeof value.isActive === "boolean" &&
    Array.isArray(value.tiers) &&
    value.tiers.every(isChallengeTierItem)
  );
}

function mapChallengeType(type: ChallengeTypeDto): TantanganMissionType {
  switch (type) {
    case "streak":
      return "login_harian";
    case "test_count":
      return "quiz_beruntun";
    case "topic_completion":
      return "quiz_sempurna";
    case "total_exp":
      return "semua_tahap";
  }
}

function resolveChallengeProgress(
  challenge: ChallengeCatalogItem,
  threshold: number,
  studentProfile?: StudentProfile | null,
): number {
  if (!studentProfile) return 0;

  const dailyItem = studentProfile.challengesToday?.items.find(
    (item) => item.id === challenge.id,
  );
  if (dailyItem) {
    return Math.max(0, Math.min(threshold, dailyItem.progress));
  }

  let rawValue = 0;
  if (challenge.type === "streak") {
    rawValue = studentProfile.streak ?? 0;
  } else if (challenge.type === "total_exp") {
    rawValue = Number(studentProfile.exp?.total ?? 0);
  }

  if (!Number.isFinite(rawValue)) return 0;
  return Math.max(0, Math.min(threshold, rawValue));
}

export function buildTantanganStages(
  challenges: ChallengeCatalogItem[],
  studentProfile?: StudentProfile | null,
): TantanganStage[] {
  if (challenges.length === 0) return [];

  return STAGE_DEFINITIONS.map((stageDef) => {
    const missions: TantanganMission[] = [];

    for (const challenge of challenges) {
      const matchingTiers = challenge.tiers.filter((tier) => tier.tier === stageDef.key);
      for (const tier of matchingTiers) {
        missions.push({
          id: `${challenge.id}:${tier.id}`,
          type: mapChallengeType(challenge.type),
          title: challenge.title,
          progress: resolveChallengeProgress(challenge, tier.threshold, studentProfile),
          total: tier.threshold,
          expReward: tier.rewardExp,
          isClaimed: false,
        });
      }
    }

    return {
      key: stageDef.key,
      label: stageDef.label,
      isUnlocked: missions.length > 0,
      missions,
    };
  });
}

export const tantanganService = {
  async getChallenges(
    level: Jenjang | string | undefined,
    signal: AbortSignal,
  ): Promise<ChallengeCatalogItem[]> {
    const { body } = await apiRequest<unknown>(API_ROUTES.learningChallenges, {
      query: { level: normalizeEducationLevel(level) },
      requireAuth: true,
      signal,
    });

    if (!Array.isArray(body.data) || !body.data.every(isChallengeCatalogItem)) {
      throw new Error("Daftar tantangan dari API tidak valid.");
    }

    return body.data.filter((challenge) => challenge.isActive);
  },
};
