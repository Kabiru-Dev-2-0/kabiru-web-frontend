"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { clearAuthSession, getAccessToken } from "@/lib/auth";
import { UserProfile } from "@/types/auth";
import { getProfile, refreshProfile } from "@/lib/user";
import { canAccess } from "@/lib/access";

const ProfileContext = createContext<UserProfile | null>(null);

export function useProfile(): UserProfile {
  const profile = useContext(ProfileContext);
  if (!profile) {
    throw new Error("useProfile harus dipakai di dalam <LearnerAuthGuard>");
  }
  return profile;
}

export function LearnerAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const pathname = usePathname();
  const allowed = !profile || canAccess(pathname, profile.educationLevel);

  useEffect(() => {
    let cancelled = false;

    async function checkAuth() {
      if (!getAccessToken()) {
        router.replace("/login");
        return;
      }

      const cached = getProfile();
      const fresh = await refreshProfile();
      if (cancelled) return;

      const result = fresh ?? cached;
      if (!result) {
        clearAuthSession();
        router.replace("/login");
        return;
      }

      setProfile(result);
    }

    checkAuth();

    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    if (!allowed) router.replace("/dashboard");
  }, [allowed, router]);

  if (!profile || !allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return <ProfileContext.Provider value={profile}>{children}</ProfileContext.Provider>;
}
