import { apiRequest } from "@/lib/api/client";
import API_ROUTES from "@/lib/api/route";
import { eksplorasiService } from "@/services/eksplorasi.service";
import type { SubjectItem } from "@/lib/api";
import type { Jenjang } from "@/types/auth";
import type { ExplorationMaterial, ExplorationTopic } from "@/data/eksplorasiData";
import type { PracticeLesson, PracticeLessonCategory } from "@/types/practiceLesson";
import type { PracticeStudyCase, PracticeStudyCaseQuestion, StudyCaseCategory } from "@/types/practiceStudyCase";
import { splitMarkdownByH2 } from "@/lib/markdown";

export interface PracticeMaterialTestCase {
  id: string;
  input: string;
  expectedOutput: string;
}

export interface PracticeMaterialHintSummary {
  id: string;
  level: number;
  type: string;
}

export interface PracticeMaterialTest {
  id: string;
  materialId?: string;
  number?: number;
  title: string;
  questionType: string;
  prompt: string;
  points: number;
  difficulty?: string;
  bloomLevel?: string;
  maxAttempts?: number | null;
  payload?: Record<string, unknown> | null;
  sampleTestCases?: PracticeMaterialTestCase[];
  availableHints?: PracticeMaterialHintSummary[];
}

export interface PracticeMaterialDetail {
  id: string;
  number: number;
  title: string;
  description: string | null;
  learningOutcome: string | null;
  content: string;
  summary: string | null;
  status: string;
  tests: PracticeMaterialTest[];
}

export interface PracticeAiSubmitPayload {
  soal: string;
  expectedOutput: string;
  studentCode: string;
  hintUsage: number;
}

export interface PracticeAiSubmitResult {
  aiScore: {
    fungsionalitas: number;
    logika: number;
    syntax: number;
    code_style: number;
    dokumentasi: number;
    konsep: number;
  };
  overallScore: number;
  flagOverride: boolean;
  aiSuggestion: string;
  aiFinishTime: string;
  hintUsage: number;
  level: string;
}

export interface PracticeContent {
  title: string;
  lesson: PracticeLesson | null;
  studyCase: PracticeStudyCase | null;
}

export interface PracticeMaterialItem extends ExplorationMaterial {
  practiceCount: number;
}

export interface PracticeSubjectContent {
  topics: ExplorationTopic[];
  materials: PracticeMaterialItem[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSubjectItem(value: unknown): value is SubjectItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.educationLevelId === "string" &&
    typeof value.educationLevelCode === "string" &&
    typeof value.name === "string" &&
    typeof value.publishedTopicCount === "number"
  );
}

function isPracticeMaterialTestCase(value: unknown): value is PracticeMaterialTestCase {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.input === "string" &&
    typeof value.expectedOutput === "string"
  );
}

function isPracticeMaterialTest(value: unknown): value is PracticeMaterialTest {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.title !== "string" ||
    typeof value.questionType !== "string" ||
    typeof value.prompt !== "string" ||
    typeof value.points !== "number"
  ) {
    return false;
  }

  const validPayload = value.payload === undefined || value.payload === null || isRecord(value.payload);
  const validTestCases =
    value.sampleTestCases === undefined ||
    (Array.isArray(value.sampleTestCases) && value.sampleTestCases.every(isPracticeMaterialTestCase));
  return validPayload && validTestCases;
}

function isPracticeMaterialDetail(value: unknown): value is PracticeMaterialDetail {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.number !== "number" ||
    typeof value.title !== "string" ||
    typeof value.content !== "string" ||
    typeof value.status !== "string" ||
    !Array.isArray(value.tests) ||
    !value.tests.every(isPracticeMaterialTest)
  ) {
    return false;
  }

  return ["description", "learningOutcome", "summary"].every((key) => typeof value[key] === "string" || value[key] === null);
}

function isPracticeAiSubmitResult(value: unknown): value is PracticeAiSubmitResult {
  if (!isRecord(value) || !isRecord(value.aiScore)) return false;

  const aiScore = value.aiScore;
  const scoreKeys = ["fungsionalitas", "logika", "syntax", "code_style", "dokumentasi", "konsep"];
  return (
    scoreKeys.every((key) => typeof aiScore[key] === "number") &&
    typeof value.overallScore === "number" &&
    typeof value.flagOverride === "boolean" &&
    typeof value.aiSuggestion === "string" &&
    typeof value.aiFinishTime === "string" &&
    typeof value.hintUsage === "number" &&
    typeof value.level === "string"
  );
}

export function normalizeEducationLevel(level?: string | null): Jenjang {
  const upper = level?.trim().toUpperCase();
  if (upper === "SD" || upper === "SMP" || upper === "SMA") {
    return upper;
  }
  return "SMA";
}

function resolveLanguage(
  category: StudyCaseCategory,
  title: string,
  tests: PracticeMaterialTest[],
): PracticeStudyCase["language"] {
  for (const test of tests) {
    const rawLang = test.payload && typeof test.payload.language === "string" ? test.payload.language.toLowerCase() : "";
    if (rawLang === "javascript" || rawLang === "js") return "javascript";
    if (rawLang === "python" || rawLang === "py") return "python";
  }

  if (category === "algoritma") return "python";

  const normalizedTitle = title.toLowerCase();
  return normalizedTitle.includes("javascript") || /\bjs\b/.test(normalizedTitle) ? "javascript" : "python";
}

function toPracticeQuestion(material: PracticeMaterialDetail, test: PracticeMaterialTest): PracticeStudyCaseQuestion | null {
  const testCases = (test.sampleTestCases ?? []).filter((testCase) => typeof testCase.expectedOutput === "string");
  const payloadExpectedOutput =
    test.payload && typeof test.payload.expectedOutput === "string" ? test.payload.expectedOutput : "";

  if (testCases.length === 0 && !payloadExpectedOutput) return null;

  const examples = testCases
    .map((testCase) => `Input: ${testCase.input}\nOutput: ${testCase.expectedOutput}`)
    .join("\n\n");
  const description = [test.prompt, examples ? `Contoh kasus:\n${examples}` : ""].filter(Boolean).join("\n\n");
  const starterCode = test.payload && typeof test.payload.starterCode === "string" ? test.payload.starterCode : "";
  const expectedOutput =
    testCases.length > 0
      ? testCases.map((testCase) => testCase.expectedOutput).join("\n")
      : payloadExpectedOutput;

  return {
    id: `${material.id}:${test.id}`,
    title: test.title,
    description,
    expectedOutput,
    starterCode,
  };
}

async function getMaterialDetail(materialId: string, signal: AbortSignal): Promise<PracticeMaterialDetail> {
  const { body } = await apiRequest<PracticeMaterialDetail>(API_ROUTES.learningMaterialDetail(materialId), {
    requireAuth: true,
    signal,
  });

  const detail: unknown = body.data;
  if (!isPracticeMaterialDetail(detail)) {
    throw new Error("Detail materi Practice dari API tidak valid.");
  }

  return detail;
}

async function getMaterialPractices(materialId: string, signal: AbortSignal): Promise<PracticeMaterialTest[]> {
  const { body } = await apiRequest<unknown>(API_ROUTES.learningMaterialPractices(materialId), {
    requireAuth: true,
    signal,
  });

  if (!Array.isArray(body.data) || !body.data.every(isPracticeMaterialTest)) {
    throw new Error("Daftar soal Practice materi dari API tidak valid.");
  }

  return body.data;
}

export const practiceService = {
  async getSubjects(level: Jenjang | string | undefined, signal: AbortSignal): Promise<SubjectItem[]> {
    const { body } = await apiRequest<unknown>(API_ROUTES.learningSubjects, {
      query: { level: normalizeEducationLevel(level) },
      requireAuth: true,
      signal,
    });

    if (!Array.isArray(body.data) || !body.data.every(isSubjectItem)) {
      throw new Error("Daftar subject Practice dari API tidak valid.");
    }

    return body.data;
  },

  async getSubjectPractice(
    level: Jenjang | string | undefined,
    subjectId: string | undefined,
    signal: AbortSignal,
  ): Promise<PracticeSubjectContent> {
    const normalizedLevel = normalizeEducationLevel(level);
    const topics = await eksplorasiService.getTopics(normalizedLevel, signal, subjectId);

    if (topics.length === 0) {
      return { topics: [], materials: [] };
    }

    const materialsByTopic = await Promise.all(
      topics.map((topic) => eksplorasiService.getMaterials(topic.id, signal)),
    );

    const allMaterials = materialsByTopic.flat();
    const candidates = allMaterials.filter((material) => (material.publishedTestCount ?? 0) > 0);

    const practiceEntries = await Promise.all(
      candidates.map(async (material) => {
        const practices = await getMaterialPractices(material.id, signal);
        return { material, practiceCount: practices.length };
      }),
    );

    const practiceMaterials: PracticeMaterialItem[] = practiceEntries
      .filter((entry) => entry.practiceCount > 0)
      .map((entry) => ({
        ...entry.material,
        practiceCount: entry.practiceCount,
      }));

    return { topics, materials: practiceMaterials };
  },

  async getTestDetail(testId: string, signal: AbortSignal): Promise<PracticeMaterialTest> {
    const { body } = await apiRequest<unknown>(API_ROUTES.learningTestDetail(testId), {
      requireAuth: true,
      signal,
    });

    if (!isPracticeMaterialTest(body.data)) {
      throw new Error("Detail soal Practice dari API tidak valid.");
    }

    return body.data;
  },

  async getContent(category: PracticeLessonCategory, itemId: string, signal: AbortSignal): Promise<PracticeContent> {
    const [material, practices] = await Promise.all([
      getMaterialDetail(itemId, signal),
      getMaterialPractices(itemId, signal).catch(() => [] as PracticeMaterialTest[]),
    ]);

    const studyCaseCategory: StudyCaseCategory = category;
    const title = material.title;
    const practiceSource = practices.length > 0 ? practices : material.tests;
    const questions = practiceSource
      .map((test) => toPracticeQuestion(material, test))
      .filter((question): question is PracticeStudyCaseQuestion => question !== null);
    const language = resolveLanguage(studyCaseCategory, title, practiceSource);

    const studyCase: PracticeStudyCase | null =
      questions.length > 0
        ? {
            id: `${category}-${itemId}-study-case`,
            category: studyCaseCategory,
            itemId,
            moduleLabel: `STUDI KASUS · ${title.toLocaleUpperCase()}`,
            title,
            description: material.description ?? material.summary ?? "",
            language,
            filename: language === "python" ? "main.py" : "main.js",
            questions,
          }
        : null;

    const markdownContent = splitMarkdownByH2(material.content);
    const sections =
      markdownContent.sections.length > 0
        ? markdownContent.sections.map((section, index) => ({
            id: `${material.id}-${index + 1}`,
            label: section.heading,
            markdown: section.markdown,
            ...(index === markdownContent.sections.length - 1 && studyCase
              ? {
                  nextAction: {
                    label: "Lanjut Studi Kasus",
                    href: `/practice/${category}/${encodeURIComponent(itemId)}/study-case`,
                  },
                }
              : {}),
          }))
        : [
            {
              id: material.id,
              label: "",
              markdown: markdownContent.introduction,
              ...(studyCase
                ? {
                    nextAction: {
                      label: "Lanjut Studi Kasus",
                      href: `/practice/${category}/${encodeURIComponent(itemId)}/study-case`,
                    },
                  }
                : {}),
            },
          ];

    const lesson: PracticeLesson = {
      id: `${category}-${itemId}`,
      category,
      parentId: itemId,
      title,
      introduction: markdownContent.sections.length > 0 ? markdownContent.introduction : undefined,
      sections,
    };

    return { title, lesson, studyCase };
  },

  async submitCode(payload: PracticeAiSubmitPayload, signal?: AbortSignal): Promise<PracticeAiSubmitResult> {
    const { body } = await apiRequest<PracticeAiSubmitResult>(API_ROUTES.aiSubmit, {
      method: "POST",
      requireAuth: true,
      signal,
      body: payload,
    });

    if (!isPracticeAiSubmitResult(body.data)) {
      throw new Error("Hasil penilaian Practice dari API tidak valid.");
    }

    return body.data;
  },
};
