"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import {
  clearAuthSession,
  fetchMyProfile,
  getAccessToken,
  startGoogleOAuth,
} from "@/lib/auth";

export interface GoogleAuthCardProps {
  mode: "login" | "register";
  title: string;
  subtitle: string;
  buttonLabel: string;
  footerText: string;
  footerLinkLabel: string;
  footerLinkHref: string;
  illustrationSrc: string;
  illustrationAlt: string;
}

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_cancelled: "Proses autentikasi Google dibatalkan.",
  invalid_oauth_state: "Sesi autentikasi Google tidak valid. Silakan coba lagi.",
  google_auth_failed:
    "Gagal terhubung dengan akun Google. Pastikan backend dan konfigurasi Google OAuth sudah aktif.",
};

function GoogleLogoIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.73-2.46 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.14H1.03v3.14C3.04 21.14 7.2 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.01A7.18 7.18 0 0 1 4.65 12c0-.7.13-1.38.38-2.01V6.85H1.03A11.97 11.97 0 0 0 0 12c0 1.93.46 3.76 1.03 5.15l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.85c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.2 0 3.04 2.86 1.03 6.85l4 3.14c.98-2.95 3.73-5.14 6.97-5.14Z"
      />
    </svg>
  );
}

export function GoogleAuthCard({
  mode,
  title,
  subtitle,
  buttonLabel,
  footerText,
  footerLinkLabel,
  footerLinkHref,
  illustrationSrc,
  illustrationAlt,
}: GoogleAuthCardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isRedirecting, setIsRedirecting] = React.useState(false);
  const [isCheckingSession, setIsCheckingSession] = React.useState(true);

  const errorCode = searchParams.get("error");
  const errorMessage = errorCode
    ? (OAUTH_ERROR_MESSAGES[errorCode] ?? "Terjadi kesalahan saat masuk dengan Google.")
    : null;

  React.useEffect(() => {
    let active = true;

    async function checkExistingSession() {
      const token = getAccessToken();
      if (!token) {
        if (active) setIsCheckingSession(false);
        return;
      }

      try {
        const profile = await fetchMyProfile();
        if (!active) return;

        if (profile.onboardingCompleted) {
          router.replace("/dashboard");
          return;
        }
        router.replace("/register/onboarding");
      } catch {
        clearAuthSession();
        if (active) setIsCheckingSession(false);
      }
    }

    void checkExistingSession();
    return () => {
      active = false;
    };
  }, [router]);

  const handleGoogleClick = () => {
    if (isRedirecting) return;
    setIsRedirecting(true);
    startGoogleOAuth(mode);
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-primary-default px-4 py-8 font-sans">
      <Card
        padding={0}
        border={false}
        shadow
        className="w-full max-w-[820px] rounded-2xl bg-white px-6 py-10 shadow-[0_18px_50px_rgba(10,36,68,0.22)] sm:px-12 sm:py-14"
      >
        {isCheckingSession ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-text-paragraph">
            <Loader2 className="h-7 w-7 animate-spin text-primary-default" />
            <p className="text-sm">Memeriksa sesi akun...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10 my-10">
            <div className="flex justify-center md:col-span-5">
              <Image
                src={illustrationSrc}
                alt={illustrationAlt}
                width={300}
                height={300}
                priority
                className="h-auto w-52 object-contain sm:w-64"
              />
            </div>

            <div className="flex flex-col items-center text-center md:col-span-7">
              <h1 className="text-2xl font-bold leading-snug text-primary-default sm:text-[26px]">
                {title}
              </h1>

              <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-text-heading">
                {subtitle}
              </p>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-4 flex w-full max-w-xs items-start gap-2 rounded-lg border border-error-active/40 bg-[#FFF5F5] px-3 py-2.5 text-left text-xs text-error-default"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleClick}
                disabled={isRedirecting}
                className="mt-7 inline-flex w-full max-w-[270px] cursor-pointer items-center justify-center gap-3 rounded-lg border border-primary-active bg-white px-6 py-2.5 text-sm font-medium text-text-heading shadow-xs transition-colors hover:bg-[#F3F8FD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-default disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isRedirecting ? (
                  <Loader2 className="h-5 w-5 animate-spin text-primary-default" />
                ) : (
                  <GoogleLogoIcon />
                )}
                <span>{isRedirecting ? "Mengalihkan..." : buttonLabel}</span>
              </button>

              <p className="mt-6 text-xs text-text-heading sm:text-sm">
                {footerText}{" "}
                <Link
                  href={footerLinkHref}
                  className="font-bold text-[#111827] transition-colors hover:text-primary-default"
                >
                  {footerLinkLabel}
                </Link>
              </p>
            </div>
          </div>
        )}
      </Card>
    </main>
  );
}
