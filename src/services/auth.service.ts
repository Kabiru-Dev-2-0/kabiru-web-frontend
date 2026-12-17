import { apiRequest } from "@/lib/api/client";
import { getRefreshToken } from "@/lib/auth";
import { GoogleAuthData, OnboardPayload, RefreshResult, UsernameCheckResult, UserProfile } from "@/types/auth";

import type { ExampleApiResult } from "@/types/example";

export const authService = {
  postGoogleAuth(code: string): Promise<ExampleApiResult<GoogleAuthData>> {
    return apiRequest<GoogleAuthData>("/auth/google", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: {
        code: code,
        redirectUri: process.env.GOOGlE_REDIRECT_URI,
      },
    });
  },

  refresh(refreshToken: string): Promise<ExampleApiResult<RefreshResult>> {
    return apiRequest<RefreshResult>(`/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: { refreshToken },
    });
  },

  putOnboard(payload: OnboardPayload): Promise<ExampleApiResult<Partial<UserProfile>>> {
    return apiRequest<Partial<UserProfile>>("/auth/onboard", {
      method: "PUT",
      requireAuth: true,
      body: payload,
    });
  },

  logout(refreshToken: string): Promise<ExampleApiResult<null>> {
    return apiRequest<null>("/auth/logout", {
      method: "POST",
      requireAuth: true,
      headers: { "Content-Type": "application/json" },
      body: { refreshToken },
    });
  },
};
