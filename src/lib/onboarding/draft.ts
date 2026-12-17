import type { Jenjang, OnboardingStep } from "@/types/auth";
import { ONBOARDING_DRAFT_KEY } from "../common";
import { isJenjang } from "./validation";

export interface OnboardingDraft {
  userId: string;
  step: OnboardingStep;
  schoolName: string;
  grade: Jenjang | null;
  username: string;
  avatarUrl: string;
}

export function saveOnboardingDraft(draft: OnboardingDraft) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // storage penuh / diblokir: draft hanya fitur tambahan, abaikan
  }
}

export function getOnboardingDraft(userId: string): OnboardingDraft | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(ONBOARDING_DRAFT_KEY);
  if (!raw) return null;

  try {
    const d = JSON.parse(raw);
    const valid =
      d &&
      d.userId === userId &&
      [1, 2, 3, 4].includes(d.step) &&
      typeof d.schoolName === "string" &&
      (d.grade === null || isJenjang(d.grade)) &&
      typeof d.username === "string" &&
      typeof d.avatarUrl === "string";
    return valid ? (d as OnboardingDraft) : null;
  } catch {
    return null;
  }
}

export function clearOnboardingDraft() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ONBOARDING_DRAFT_KEY);
}