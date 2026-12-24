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

  learningTestDetail: (testId: string) => `/learning/tests/${encodeURIComponent(testId)}`,

  learningChallenges: "/learning/challenges",

  aiSubmit: "/ai/submit",
} as const;

export default API_ROUTES;
