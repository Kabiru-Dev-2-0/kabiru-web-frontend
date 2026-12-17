"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  clearAuthSession,
  fetchMyProfile,
  getAccessToken,
  getCachedProfile,
  type UserProfile,
} from "@/lib/auth";

const LearnerProfileContext = React.createContext<UserProfile | null>(null);

export function useLearnerProfile(): UserProfile | null {
  return React.useContext(LearnerProfileContext);
}

export function LearnerAuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [isReady, setIsReady] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    async function verifySession() {
      const token = getAccessToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      const cached = getCachedProfile();
      if (cached && !cached.onboardingCompleted) {
        router.replace("/register/onboarding");
        return;
      }

      try {
        const freshProfile = await fetchMyProfile();
        if (!active) return;

        if (!freshProfile.onboardingCompleted) {
          router.replace("/register/onboarding");
          return;
        }

        setProfile(freshProfile);
        setIsReady(true);
      } catch {
        clearAuthSession();
        if (active) router.replace("/login");
      }
    }

    void verifySession();
    return () => {
      active = false;
    };
  }, [router]);

  if (!isReady) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3 text-text-paragraph">
          <Loader2 className="h-8 w-8 animate-spin text-primary-default" />
          <p className="text-sm">Memuat akun belajarmu...</p>
        </div>
      </div>
    );
  }

  return (
    <LearnerProfileContext.Provider value={profile}>
      {children}
    </LearnerProfileContext.Provider>
  );
}
