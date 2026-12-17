import type { Jenjang, OnboardingStep } from "@/types/auth";
import { GRADE_OPTIONS, USERNAME_MAX, USERNAME_MIN } from "./constants";

export function isJenjang(value: unknown): value is Jenjang {
  return GRADE_OPTIONS.some((o) => o.value === value);
}

export function validateUsernameFormat(value: string): { valid: boolean; reason?: string } {
  if (value.length < USERNAME_MIN || value.length > USERNAME_MAX) {
    return { valid: false, reason: `Username harus ${USERNAME_MIN}-${USERNAME_MAX} karakter.` };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(value)) {
    return { valid: false, reason: "Username hanya boleh berisi huruf, angka, dan underscore (_)." };
  }
  return { valid: true };
}

export function computeMaxUnlockedStep(params: {
  schoolName: string;
  grade: Jenjang | null;
  username: string;
}): OnboardingStep {
  if (!params.schoolName.trim()) return 1;
  if (!params.grade) return 2;
  if (!params.username.trim()) return 3;
  return 4;
}