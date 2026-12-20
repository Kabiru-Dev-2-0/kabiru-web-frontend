import { apiRequest } from "@/lib/api/client";
import { DashboardResponse } from "@/types/dashboard";

import type { ExampleApiResult } from "@/types/example";

export const dashboardService = {
  getDashboard(): Promise<ExampleApiResult<DashboardResponse>> {
    return apiRequest<DashboardResponse>("/learning/topics", {
      method: "GET",
      requireAuth: true,
      headers: {
        "Content-Type": "application/json",
      },
    });
  },
};
