import { ApiClientError, OnboardPayload, UserProfile } from "@/types/auth";
import { authService } from "@/services/auth.service";
import { ACCESS_TOKEN_KEY, PROFILE_CACHE_KEY, REFRESH_TOKEN_KEY } from "./common";
import { refreshProfile, updatePartialProfile } from "./user";
import { clearOnboardingDraft } from "./onboarding/draft";

export type PostLoginRoute = "/onboarding" | "/dashboard";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

function saveAuthSession(params: { accessToken: string; refreshToken: string; profile?: UserProfile }) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCESS_TOKEN_KEY, params.accessToken);
  window.localStorage.setItem(REFRESH_TOKEN_KEY, params.refreshToken);
  if (params.profile) {
    window.localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(params.profile));
  }
}


export function clearAuthSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  window.localStorage.removeItem(PROFILE_CACHE_KEY);
  clearOnboardingDraft();
}

export async function logout(): Promise<void> {
  const refreshToken = getRefreshToken();

  try {
    if (refreshToken) await authService.logout(refreshToken);
    clearAuthSession();
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    clearAuthSession();
  }
}

let refreshPromise: Promise<string | null> | null = null;

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearAuthSession();
      return null;
    }

    try {
      const res = await authService.refresh(refreshToken);
      const tokens = res?.body.data;
      if (!tokens?.accessToken) {
        clearAuthSession();
        return null;
      }

      saveAuthSession({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken ?? refreshToken,
      });

      return tokens.accessToken;
    } catch {
      clearAuthSession();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function saveOnboard(payload: OnboardPayload) {
  try {
    const res = await authService.putOnboard(payload);
    if (res.status == 403) return clearAuthSession();
    if (!res.body.data) return;

    updatePartialProfile(res.body.data);
  } catch {
    return null;
  }
}

export async function googleMFA(response: any) {
  try {
    const res = await authService.postGoogleAuth(response.code);
    if (!res?.body.data?.accessToken) {
      clearAuthSession();
      return null;
    }

    saveAuthSession({
      accessToken: res.body.data.accessToken,
      refreshToken: res.body.data.refreshToken,
    });

    await refreshProfile(); // di-await supaya profil sudah ada saat halaman tujuan dirender

    return res.body.data.isNewUser ? "/onboarding" : "/dashboard";
  } catch (error) {
    console.error("Google login error:", error);
  }
}
