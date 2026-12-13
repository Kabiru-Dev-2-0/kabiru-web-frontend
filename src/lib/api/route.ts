/**
 * API ROUTES
 *
 * Kumpulan endpoint API Gateway Kabiru.
 */

const API_ROUTES = {
  health: "/health",

  learningTopics: "/learning/topics",

  learningMaterials: "/learning/materials",

  learningMaterialDetail: (materialId: string) => `/learning/materials/${encodeURIComponent(materialId)}`,
} as const;

export default API_ROUTES;
