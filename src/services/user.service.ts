import { apiRequest } from "@/lib/api/client";
import API_ROUTES from "@/lib/api/route";
import type { StudentProfile } from "@/types/studentProfile";
import { UsernameCheckResult, UserProfile } from "@/types/auth";

import type { ExampleApiResult } from "@/types/example";

export const userService = {
  async getStudentProfile(signal: AbortSignal): Promise<StudentProfile> {
    const { body } = await apiRequest<StudentProfile>(API_ROUTES.studentProfile, { requireAuth: true, signal });
    const profile = body.data;
    if (!profile?.exp || !Array.isArray(profile.challengesToday?.items)) {
      throw new Error("Respons profil siswa tidak lengkap.");
    }
    return profile;
  },

  checkUsername(username: string): Promise<ExampleApiResult<UsernameCheckResult>> {
    const query = new URLSearchParams({ username });
    return apiRequest<UsernameCheckResult>(`/auth/username-availability?${query.toString()}`, { method: "GET", requireAuth: true });
  },

  fetchProfile(): Promise<ExampleApiResult<UserProfile>> {
    return apiRequest<UserProfile>("/users/me", {
      method: "GET",
      requireAuth: true,
    });
  },
};
