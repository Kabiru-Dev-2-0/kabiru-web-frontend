import { apiRequest } from "@/lib/api/client";
import API_ROUTES from "@/lib/api/route";

export interface QuizGameModuleSummary {
  versionId: string;
  version: string;
  moduleId: string;
  moduleSlug: string;
  moduleName: string;
  source: "template" | "custom";
  templateId: string | null;
  maxScore: number;
}

export interface QuizItem {
  id: string;
  materialId: string;
  number: number;
  title: string;
  questionType: string;
  prompt: string;
  points: number;
  difficulty: "easy" | "medium" | "hard";
  bloomLevel: string;
  maxAttempts: number | null;
  gameModuleVersionId: string | null;
  gameModule?: QuizGameModuleSummary | null;
  status: string;
}

export interface GamePlayerFile {
  relativePath: string;
  content: string | null;
  mimeType: string;
  isEntrypoint: boolean;
  publicUrl?: string | null;
}

export interface GamePlayerPayload {
  versionId: string;
  version: string;
  moduleId: string;
  moduleSlug: string;
  moduleName: string;
  source: "template" | "custom";
  templateId: string | null;
  config: Record<string, unknown>;
  manifest: Record<string, unknown> | null;
  maxScore: number;
  baseStorageUrl?: string;
  files: GamePlayerFile[];
}

export interface GameSubmissionResult {
  submissionId?: string;
  testId?: string;
  challengeId?: string;
  periodStart?: string;
  finalScore: number;
  bestScore?: number;
  rawScore: number;
  rawMax: number;
  maxScore?: number;
  unit: string | null;
  passed: boolean;
  mastery?: string;
  expEarned: number;
  totalExp?: number | string;
  currentLevel?: {
    id: string;
    name: string;
    minExp: number;
  } | null;
  leveledUp: boolean;
  isPreview?: boolean;
  isFirstCompletion?: boolean;
  currentStreak?: number;
  longestStreak?: number;
  attemptsCount?: number;
  unlockedTiers?: Array<{
    tierId: string;
    tier: "bronze" | "silver" | "gold";
    threshold: number;
    rewardExp: number;
    badgeId: string | null;
    newlyUnlocked: boolean;
  }>;
  newlyAwardedBadges?: Array<{
    id: string;
    code: string;
    name: string;
  }>;
}

export interface SideQuestTier {
  id: string;
  tier: "bronze" | "silver" | "gold";
  threshold: number;
  rewardExp: number;
  isUnlocked?: boolean;
  badge: {
    id: string;
    code: string;
    name: string;
    description: string | null;
    iconAsset?: { publicUrl?: string | null } | null;
  } | null;
}

export interface SideQuestChallenge {
  id: string;
  code: string;
  type: "streak" | "total_exp" | "test_count" | "topic_completion";
  educationLevelCode: string | null;
  title: string;
  description: string | null;
  period: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  gameModuleVersionId: string | null;
  maxScore: number | null;
  isActive: boolean;
  tiers: SideQuestTier[];
  progress?: {
    currentValue: number;
    bestValue: number;
    targetValue: number;
    percent: number;
    completed: boolean;
    periodStart?: string;
  } | null;
}

export interface SubmitGamePayloadInput {
  score?: number;
  rawScore?: number;
  rawMax?: number;
  unit?: string | null;
  durationSeconds?: number;
  hintsUsed?: number;
  answers?: Record<string, unknown>;
}

export interface MaterialDetailSummary {
  id: string;
  title: string;
  number?: number;
  description?: string | null;
  summary?: string | null;
}

function requireData<T>(data: T | undefined, context: string): T {
  if (data === undefined || data === null) {
    throw new Error(`Respons server tidak valid saat ${context}.`);
  }
  return data;
}

export const gameService = {
  async getStudentStreak(signal?: AbortSignal): Promise<number | null> {
    try {
      const { body } = await apiRequest<{ streak?: number; currentStreak?: number }>(
        API_ROUTES.studentProfile,
        {
          method: "GET",
          requireAuth: true,
          signal,
        },
      );
      const val = body.data?.streak ?? body.data?.currentStreak;
      return typeof val === "number" ? val : null;
    } catch {
      return null;
    }
  },

  async getMaterialDetail(
    materialId: string,
    signal?: AbortSignal,
  ): Promise<MaterialDetailSummary | null> {
    const { body } = await apiRequest<MaterialDetailSummary>(
      API_ROUTES.learningMaterialDetail(materialId),
      {
        method: "GET",
        requireAuth: true,
        signal,
      },
    );
    return body.data ?? null;
  },

  async getMaterialQuizzes(materialId: string, signal?: AbortSignal): Promise<QuizItem[]> {
    const { body } = await apiRequest<QuizItem[]>(API_ROUTES.learningMaterialQuizzes(materialId), {
      method: "GET",
      requireAuth: true,
      signal,
    });
    return Array.isArray(body.data) ? body.data : [];
  },

  async getGamePlayerPayload(versionId: string, signal?: AbortSignal): Promise<GamePlayerPayload> {
    const { body } = await apiRequest<GamePlayerPayload>(API_ROUTES.gamePlayer(versionId), {
      method: "GET",
      requireAuth: true,
      signal,
    });
    return requireData(body.data, "memuat payload modul game");
  },

  async submitQuizGame(
    testId: string,
    payload: SubmitGamePayloadInput,
  ): Promise<GameSubmissionResult> {
    const { body } = await apiRequest<GameSubmissionResult>(API_ROUTES.progressSubmissions, {
      method: "POST",
      requireAuth: true,
      body: {
        testId,
        ...payload,
      },
    });
    return requireData(body.data, "menyimpan hasil quiz");
  },

  async getSideQuestChallenges(
    level: string,
    signal?: AbortSignal,
  ): Promise<SideQuestChallenge[]> {
    const { body } = await apiRequest<SideQuestChallenge[]>(API_ROUTES.learningChallenges, {
      method: "GET",
      requireAuth: true,
      query: { level: level.toUpperCase(), onlyActive: true },
      signal,
    });
    const list = Array.isArray(body.data) ? body.data : [];
    // Hanya tampilkan challenge yang menautkan modul mini-game (Side Quest Game)
    return list.filter((item) => Boolean(item.gameModuleVersionId));
  },

  async getSideQuestDetail(
    challengeId: string,
    signal?: AbortSignal,
  ): Promise<SideQuestChallenge> {
    const { body } = await apiRequest<SideQuestChallenge>(
      API_ROUTES.learningChallengeDetail(challengeId),
      {
        method: "GET",
        requireAuth: true,
        signal,
      },
    );
    return requireData(body.data, "memuat detail Side Quest");
  },

  async submitSideQuestGame(
    challengeId: string,
    payload: SubmitGamePayloadInput,
  ): Promise<GameSubmissionResult> {
    const { body } = await apiRequest<GameSubmissionResult>(
      API_ROUTES.learningChallengeSubmit(challengeId),
      {
        method: "POST",
        requireAuth: true,
        body: payload,
      },
    );
    return requireData(body.data, "menyimpan hasil Side Quest");
  },
};
