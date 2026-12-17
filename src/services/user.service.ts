import { apiRequest } from "@/lib/api/client";
import { UsernameCheckResult, UserProfile } from "@/types/auth";

import type { ExampleApiResult, ExampleMaterial, ExampleMaterialsParams } from "@/types/example";

export const userService = {
  checkUsername(username: string): Promise<ExampleApiResult<UsernameCheckResult>> {
    const query = new URLSearchParams({ username });
    return apiRequest<UsernameCheckResult>(`/users/username-availability?${query.toString()}`, { method: "GET", requireAuth: true });
  },

  fetchProfile(): Promise<ExampleApiResult<UserProfile>> {
    return apiRequest<UserProfile>("/users/me", {
      method: "GET",
      requireAuth: true,
    });
  },
};
