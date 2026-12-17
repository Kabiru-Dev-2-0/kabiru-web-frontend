/**
 * AUTH API TYPES
 */
export interface GoogleAuthData {
  userId: string;
  email: string;
  fullName: string;
  avatarUrl: string;
  role: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  isNewUser: boolean;
}

export type UserRole = "student" | "teacher" | "admin" | "developer";
export type Jenjang = "SD" | "SMP" | "SMA";
export type OnboardingStep = 1 | 2 | 3 | 4

export interface UserProfile {
  id: string;
  userId: string;
  fullName: string;
  username?: string | null;
  avatarUrl?: string | null;
  schoolName?: string | null;
  educationLevel?: Jenjang;
  onboardingStep?: OnboardingStep;
  onboardingCompleted?: boolean;
  role: UserRole;
}

export interface UsernameCheckResult {
  username: string;
  available: boolean;
}

export interface RefreshResult {
  userId: string;
  accessToken: string;
  refreshToken: string
}

export interface OnboardPayload {
  username: string;
  schoolName: string;
  educationLevel: Jenjang;
  avatarUrl: string;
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