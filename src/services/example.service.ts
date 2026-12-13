import { apiRequest } from "@/lib/api/client";

import type { ExampleApiResult, ExampleMaterial, ExampleMaterialsParams } from "@/types/example";

/**
 * EXAMPLE SERVICE
 *
 * Kumpulan service pemanggilan API untuk halaman Example.
 */
export const exampleService = {
  /**
   * Mengambil daftar materi.
   *
   * GET /learning/materials
   */
  getMaterials(params: ExampleMaterialsParams, signal?: AbortSignal): Promise<ExampleApiResult<ExampleMaterial[]>> {
    return apiRequest<ExampleMaterial[]>("/api/example/learning/materials", {
      method: "GET",
      baseUrl: typeof window === "undefined" ? undefined : window.location.origin,

      query: {
        topicId: params.topicId,
        page: params.page ?? 1,
        limit: params.limit ?? 50,
      },

      signal,
    });
  },
};
