import { ApiClientError, UserProfile } from "@/types/auth";
import { PROFILE_CACHE_KEY } from "./common";
import { getRefreshToken } from "./auth";
import { userService } from "@/services/user.service";

export function updatePartialProfile(partial: Partial<UserProfile>): UserProfile | null {
  if (typeof window === "undefined") return null;

  const current = getProfile();
  if (!current) return null;

  const merged: UserProfile = { ...current };
  for (const key of Object.keys(partial) as (keyof UserProfile)[]) {
    const value = partial[key];
    if (value !== undefined) {
      (merged as any)[key] = value;
    }
  }

  saveCachedProfile(merged);
  return merged;
}

export function saveCachedProfile(profile: UserProfile) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
}

export function getProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(PROFILE_CACHE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export async function refreshProfile(): Promise<UserProfile | null> {
  try {
    const res = await userService.fetchProfile();
    if (!res.body.data) throw new ApiClientError("INVALID_RESPONSE", "Respons server tidak valid.", res.status);
    saveCachedProfile(res.body.data);
    return res.body.data
  } catch {
    return null;
  }
}