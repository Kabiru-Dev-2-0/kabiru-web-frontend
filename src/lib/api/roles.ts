/**
 * API ROLES
 *
 * Role yang didukung oleh API Gateway.
 */

export const API_ROLES = {
  STUDENT: "student",
  TEACHER: "teacher",
  ADMIN: "admin",
  DEVELOPER: "developer",
} as const;

export type ApiRole = (typeof API_ROLES)[keyof typeof API_ROLES];

export function isValidApiRole(role: string): role is ApiRole {
  return Object.values(API_ROLES).includes(role as ApiRole);
}

/**
 * Header simulasi aktor untuk development.
 */
export function getDevActorHeaders(): Record<string, string> {
  if (process.env.NODE_ENV !== "development") {
    return {};
  }

  const role = process.env.NEXT_PUBLIC_API_DEV_ROLE;

  if (!role || !isValidApiRole(role)) {
    return {};
  }

  return {
    "x-dev-role": role,
  };
}
