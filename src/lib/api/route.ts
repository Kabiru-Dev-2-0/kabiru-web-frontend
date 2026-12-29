/**
 * API ROUTES
 *
 * Kumpulan endpoint API Gateway Kabiru.
 */

const API_ROUTES = {
  health: "/health",

  studentProfile: "/students/me/profile",

  learningSubjects: "/learning/subjects",

  learningTopics: "/learning/topics",

  learningMaterials: "/learning/materials",

  learningMaterialDetail: (materialId: string) => `/learning/materials/${encodeURIComponent(materialId)}`,

  learningMaterialPractices: (materialId: string) => `/learning/materials/${encodeURIComponent(materialId)}/practices`,

  learningMaterialQuizzes: (materialId: string) => `/learning/materials/${encodeURIComponent(materialId)}/quizzes`,

  learningTestDetail: (testId: string) => `/learning/tests/${encodeURIComponent(testId)}`,

  learningChallenges: "/learning/challenges",

  learningChallengeDetail: (challengeId: string) => `/learning/challenges/${encodeURIComponent(challengeId)}`,

  learningChallengeSubmit: (challengeId: string) => `/learning/challenges/${encodeURIComponent(challengeId)}/submit`,

  gamePlayer: (versionId: string) => `/game/player/${encodeURIComponent(versionId)}`,

  progressSubmissions: "/progress/submissions",

  aiSubmit: "/ai/submit",
} as const;

export default API_ROUTES;
