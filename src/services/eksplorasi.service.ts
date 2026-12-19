import { apiRequest, type ApiQuery } from "@/lib/api/client";
import API_ROUTES from "@/lib/api/route";
import type { Jenjang } from "@/types/auth";
import type { ExplorationMaterial, ExplorationTopic } from "@/data/eksplorasiData";

async function getPublished<T extends { status: string; number: number }>(
  endpoint: string,
  filters: ApiQuery,
  signal: AbortSignal,
): Promise<T[]> {
  const items: T[] = [];
  let page = 1;
  while (true) {
    const { body } = await apiRequest<T[]>(endpoint, {
      query: { ...filters, page, limit: 50 },
      requireAuth: true,
      signal,
    });
    if (!Array.isArray(body.data)) throw new Error("Daftar pembelajaran tidak valid.");
    items.push(...body.data.filter((item) => item.status === "published"));
    if (page >= (body.meta?.pagination?.totalPages ?? 1) || body.data.length === 0) break;
    page++;
  }
  return items.sort((a, b) => a.number - b.number);
}

export const eksplorasiService = {
  getTopics(level: Jenjang, signal: AbortSignal, subjectId?: string) {
    return getPublished<ExplorationTopic>(API_ROUTES.learningTopics, { level, subjectId }, signal);
  },

  getMaterials(topicId: string, signal: AbortSignal) {
    return getPublished<ExplorationMaterial>(API_ROUTES.learningMaterials, { topicId }, signal);
  },

  getPracticeMaterials(level: Jenjang, subjectId: string, signal: AbortSignal) {
    return getPublished<ExplorationMaterial>(API_ROUTES.learningMaterials, { hasPractice: true, level, subjectId }, signal);
  },
};
