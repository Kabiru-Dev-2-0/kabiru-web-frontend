import { apiRequest } from "@/lib/api/client";
import type { Jenjang } from "@/types/auth";
import type { DashboardResponse } from "@/types/dashboard";
import type { ExampleApiResult } from "@/types/example";

export const dashboardService = {
  getDashboard(level?: Jenjang): Promise<ExampleApiResult<DashboardResponse>> {
    return apiRequest<DashboardResponse>("/learning/topics", {
      method: "GET",
      requireAuth: true,
      query: {
        level,
      },
      headers: {
        "Content-Type": "application/json",
      },
    });
  },
};
