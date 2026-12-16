import type { Jenjang } from "@/types/auth";

export const USERNAME_MIN = 4;
export const USERNAME_MAX = 10;
export const USERNAME_TAKEN_MESSAGE = "Oops, username ini sudah dipakai orang lain. Silakan pilih username lain.";
export const SCHOOL_NAME_MIN = 3;

export const GRADE_OPTIONS: ReadonlyArray<{ value: Jenjang; label: string }> = [
  { value: "SD", label: "SD" },
  { value: "SMP", label: "SMP" },
  { value: "SMA", label: "SMA" },
];