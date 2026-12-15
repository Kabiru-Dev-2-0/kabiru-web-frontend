"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import {
  saveAuthSession,
  fetchMyProfile,
  saveCachedProfile,
  type UserProfile,
  type UserRole,
} from "@/lib/auth";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_auth_failed:
    "Gagal terhubung dengan akun Google. Pastikan konfigurasi Google OAuth aktif.",
  google_cancelled: "Proses autentikasi Google dibatalkan.",
  invalid_oauth_state: "Sesi autentikasi tidak valid. Silakan coba lagi.",
};

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // API Gateway mengirim token langsung di query params setelah OAuth callback
  const accessToken = searchParams.get("accessToken")?.trim() ?? "";
  const refreshToken = searchParams.get("refreshToken")?.trim() ?? "";
  const userId = searchParams.get("userId")?.trim() ?? "";
  const role = (searchParams.get("role")?.trim() as UserRole) || "student";
  const isNewUser = searchParams.get("isNewUser") === "true";
  const errorParam = searchParams.get("error")?.trim() ?? "";

  const [sessionError, setSessionError] = React.useState<string | null>(null);
  const processedRef = React.useRef(false);

  const error = errorParam
    ? (OAUTH_ERROR_MESSAGES[errorParam] ??
      "Terjadi kesalahan saat masuk dengan Google.")
    : !accessToken || !refreshToken
      ? "Data autentikasi tidak ditemukan."
      : sessionError;

  React.useEffect(() => {
    if (errorParam || !accessToken || !refreshToken) return;
    if (processedRef.current) return;
    processedRef.current = true;

    let active = true;

    async function completeSession() {
      try {
        saveAuthSession({ accessToken, refreshToken });

        let profile: UserProfile | null = null;
        try {
          profile = await fetchMyProfile();
        } catch {
          // Fallback jika /users/me gagal atau profil belum selesai tersinkron
          const now = new Date().toISOString();
          profile = {
            id: userId,
            userId,
            fullName: "Pengguna Kabiru",
            role,
            onboardingStep: 1,
            onboardingCompleted: !isNewUser,
            createdAt: now,
            updatedAt: now,
          };
          saveCachedProfile(profile);
        }

        if (!active) return;

        if (isNewUser || !profile.onboardingCompleted) {
          router.replace("/register/onboarding");
        } else {
          router.replace("/dashboard");
        }
      } catch (err) {
        if (!active) return;
        setSessionError(
          err instanceof Error
            ? err.message
            : "Gagal menyelesaikan login Google.",
        );
      }
    }

    void completeSession();
    return () => {
      active = false;
    };
  }, [accessToken, refreshToken, userId, role, isNewUser, errorParam, router]);

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-primary-default px-4 py-8 font-sans">
      <Card
        padding={32}
        border={false}
        shadow
        className="flex w-full max-w-md flex-col items-center rounded-2xl bg-white text-center shadow-[0_18px_50px_rgba(10,36,68,0.22)]"
      >
        {error ? (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFF0F0] text-error-default">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-lg font-bold text-text-heading">
              Gagal Masuk dengan Google
            </h1>
            <p className="mt-2 text-sm text-text-paragraph">{error}</p>
            <Link
              href="/login"
              className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary-default px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
            >
              Kembali ke Halaman Login
            </Link>
          </>
        ) : (
          <>
            <Loader2 className="h-9 w-9 animate-spin text-primary-default" />
            <h1 className="mt-4 text-lg font-bold text-text-heading">
              Menghubungkan Akun Google
            </h1>
            <p className="mt-1.5 text-sm text-text-paragraph">
              Sebentar ya, kami sedang menyiapkan akun belajarmu...
            </p>
          </>
        )}
      </Card>
    </main>
  );
}

export default function AuthCallbackPage() {
  return (
    <React.Suspense
      fallback={
        <main className="flex min-h-screen w-full items-center justify-center bg-primary-default px-4 py-8">
          <Loader2 className="h-8 w-8 animate-spin text-white" />
        </main>
      }
    >
      <AuthCallbackContent />
    </React.Suspense>
  );
}
