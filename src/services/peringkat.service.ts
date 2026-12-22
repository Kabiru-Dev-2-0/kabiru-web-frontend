import { apiRequest } from "@/lib/api/client";

import type { ExampleApiResult, ExampleMaterial, ExampleMaterialsParams } from "@/types/example";
import { Leaderboard, PeringkatParam } from "@/types/peringkat";

/**
 * EXAMPLE SERVICE
 *
 * Kumpulan service pemanggilan API untuk halaman Example.
 */
export const peringkatService = {
  /**
   * Mengambil daftar materi.
   *
   * GET /learning/materials
   */
  getPeringkat(params: PeringkatParam): Promise<ExampleApiResult<Leaderboard[]>> {
    return apiRequest<Leaderboard[]>("/progress/leaderboard", {
      method: "GET",
      requireAuth: true,

      query: {
        page: params.page ?? 1,
        limit: params.limit ?? 20
      },
    });
  },
};
