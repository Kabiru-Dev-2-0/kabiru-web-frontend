export type UserRole = "student" | "teacher" | "admin" | "developer";
export type SmaGrade = "10" | "11" | "12";
export type OnboardingStep = 1 | 2 | 3 | 4;

export interface UserProfile {
  id: string;
  userId: string;
  email?: string;
  fullName: string;
  username?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  schoolName?: string | null;
  educationLevel?: string | null;
  grade?: SmaGrade | null;
  onboardingStep: OnboardingStep;
  onboardingCompleted: boolean;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface GoogleOAuthExchangePayload {
  code: string;
  redirectUri: string;
}

export interface OAuthExchangeResult {
  userId: string;
  role: UserRole;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  isNewUser: boolean;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  profile?: UserProfile;
}

export interface UsernameCheckResult {
  username: string;
  valid: boolean;
  available: boolean;
  reason?: string;
}

export interface OnboardingUpdatePayload {
  step?: OnboardingStep;
  activeStep?: OnboardingStep;
  schoolName?: string;
  grade?: SmaGrade;
  username?: string;
  avatarUrl?: string;
  complete?: boolean;
}

export class ApiClientError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export const AVATAR_OPTIONS: readonly string[] = [
  "/icons/avatars/avatar-default.png",
  "/icons/avatars/avatar-1.png",
  "/icons/avatars/avatar-2.png",
  "/icons/avatars/avatar-3.png",
  "/icons/avatars/avatar-4.png",
  "/icons/avatars/avatar-5.png",
  "/icons/avatars/avatar-6.png",
  "/icons/avatars/avatar-7.png",
  "/icons/avatars/avatar-8.png",
  "/icons/avatars/avatar-9.png",
  "/icons/avatars/avatar-10.png",
  "/icons/avatars/avatar-11.png",
  "/icons/avatars/avatar-12.png",
  "/icons/avatars/avatar-13.png",
  "/icons/avatars/avatar-14.png",
  "/icons/avatars/avatar-15.png",
  "/icons/avatars/avatar-16.png",
  "/icons/avatars/avatar-17.png",
];

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/v1";

const ACCESS_TOKEN_KEY = "kabiru_access_token";
const REFRESH_TOKEN_KEY = "kabiru_refresh_token";
const PROFILE_CACHE_KEY = "kabiru_user_profile";

export function getGoogleCallbackUri(): string {
  if (process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI) {
    return process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI;
  }
  if (typeof window !== "undefined") {
    return `${window.location.origin}/auth/callback`;
  }
  return "http://localhost:3001/auth/callback";
}

export function validateUsernameFormat(rawUsername: string): {
  valid: boolean;
  reason?: string;
} {
  if (!rawUsername) {
    return { valid: false, reason: "Username wajib diisi." };
  }
  if (/[A-Z]/.test(rawUsername)) {
    return {
      valid: false,
      reason: "Username tidak boleh mengandung huruf besar.",
    };
  }
  if (/\s/.test(rawUsername)) {
    return {
      valid: false,
      reason: "Username tidak boleh mengandung spasi.",
    };
  }
  if (!/^[a-z0-9_]+$/.test(rawUsername)) {
    return {
      valid: false,
      reason:
        "Username hanya boleh berisi huruf kecil, angka, dan garis bawah (_).",
    };
  }
  if (rawUsername.length < 4 || rawUsername.length > 10) {
    return {
      valid: false,
      reason: "Gunakan 4-10 karakter tanpa spasi.",
    };
  }
  return { valid: true };
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function getCachedProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(PROFILE_CACHE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function saveAuthSession(params: {
  accessToken: string;
  refreshToken: string;
  profile?: UserProfile;
}) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCESS_TOKEN_KEY, params.accessToken);
  window.localStorage.setItem(REFRESH_TOKEN_KEY, params.refreshToken);
  if (params.profile) {
    window.localStorage.setItem(
      PROFILE_CACHE_KEY,
      JSON.stringify(params.profile),
    );
  }
}

export function saveCachedProfile(profile: UserProfile) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
}

export function clearAuthSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
  window.localStorage.removeItem(PROFILE_CACHE_KEY);
}

export function buildFallbackProfileFromOAuth(
  result: OAuthExchangeResult,
): UserProfile {
  const now = new Date().toISOString();
  return {
    id: result.userId,
    userId: result.userId,
    email: result.email,
    fullName: result.fullName,
    avatarUrl: result.avatarUrl ?? null,
    onboardingStep: 1,
    onboardingCompleted: !result.isNewUser,
    role: result.role,
    createdAt: now,
    updatedAt: now,
  };
}

export function startGoogleOAuth(intent: "login" | "register") {
  if (typeof window === "undefined") return;
  const url = new URL(`${API_BASE_URL}/auth/google`);
  url.searchParams.set("intent", intent);
  url.searchParams.set("redirectOrigin", window.location.origin);
  window.location.href = url.toString();
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      clearAuthSession();
      return null;
    }

    const body = (await res.json()) as {
      data?: { accessToken?: string; refreshToken?: string };
      accessToken?: string;
      refreshToken?: string;
    };
    const nextAccess = body?.data?.accessToken ?? body?.accessToken;
    const nextRefresh = body?.data?.refreshToken ?? body?.refreshToken;
    if (!nextAccess || !nextRefresh) {
      clearAuthSession();
      return null;
    }

    saveAuthSession({
      accessToken: nextAccess,
      refreshToken: nextRefresh,
    });
    return nextAccess;
  } catch {
    return null;
  }
}

async function apiFetch<T>(
  path: string,
  options: RequestInit & { requireAuth?: boolean } = {},
): Promise<T> {
  const { requireAuth = true, headers: customHeaders, ...rest } = options;

  const execute = async (token: string | null) => {
    const headers = new Headers(customHeaders);
    if (!headers.has("Content-Type") && rest.body) {
      headers.set("Content-Type", "application/json");
    }
    if (requireAuth && token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers,
    });
  };

  let token = requireAuth ? getAccessToken() : null;
  if (requireAuth && !token) {
    throw new ApiClientError(
      "UNAUTHENTICATED",
      "Sesi tidak ditemukan. Silakan masuk terlebih dahulu.",
      401,
    );
  }

  let response = await execute(token);
  if (response.status === 401 && requireAuth) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      token = refreshed;
      response = await execute(token);
    }
  }

  const payload = (await response.json().catch(() => null)) as
    | {
        data?: T;
        error?: { code?: string; message?: string };
        message?: string;
      }
    | (T & { error?: { code?: string; message?: string } })
    | null;

  if (!response.ok) {
    const errObj =
      payload && typeof payload === "object" && "error" in payload
        ? payload.error
        : undefined;
    const errMsg =
      errObj?.message ??
      (payload && typeof payload === "object" && "message" in payload && typeof payload.message === "string"
        ? payload.message
        : "Terjadi kesalahan saat menghubungi server.");
    throw new ApiClientError(
      errObj?.code ?? "REQUEST_FAILED",
      errMsg,
      response.status,
    );
  }

  if (payload && typeof payload === "object" && "data" in payload && payload.data !== undefined) {
    return payload.data as T;
  }

  if (payload && typeof payload === "object") {
    return payload as T;
  }

  throw new ApiClientError(
    "INVALID_RESPONSE",
    "Respons server tidak valid.",
    response.status,
  );
}

export async function exchangeGoogleOAuthCode(
  code: string,
  redirectUri: string = getGoogleCallbackUri(),
): Promise<OAuthExchangeResult> {
  const result = await apiFetch<OAuthExchangeResult>("/auth/google/exchange", {
    method: "POST",
    requireAuth: false,
    body: JSON.stringify({ code, redirectUri }),
  });

  if (!result.accessToken || !result.refreshToken) {
    throw new ApiClientError(
      "INVALID_OAUTH_TOKENS",
      "Token autentikasi tidak diterima dari server.",
      500,
    );
  }

  const profile = result.profile ?? buildFallbackProfileFromOAuth(result);
  saveAuthSession({
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
    profile,
  });

  return {
    ...result,
    profile,
  };
}

export async function fetchMyProfile(): Promise<UserProfile> {
  const profile = await apiFetch<UserProfile>("/users/me", {
    method: "GET",
  });
  saveCachedProfile(profile);
  return profile;
}

export async function checkUsernameAvailability(
  username: string,
): Promise<UsernameCheckResult> {
  const query = new URLSearchParams({ username });
  return apiFetch<UsernameCheckResult>(
    `/users/username-availability?${query.toString()}`,
    { method: "GET" },
  );
}

export async function updateOnboardingStep(
  payload: OnboardingUpdatePayload,
): Promise<UserProfile> {
  const profile = await apiFetch<UserProfile>("/users/me/onboarding", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  saveCachedProfile(profile);
  return profile;
}
