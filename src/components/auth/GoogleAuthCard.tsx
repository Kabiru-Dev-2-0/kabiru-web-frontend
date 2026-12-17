"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { getAccessToken } from "@/lib/auth";
import GoogleLoginButton from "./GoogleLoginButton";
import { useEffect, useState } from "react";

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
  const searchParams = useSearchParams();

  const errorCode = searchParams.get("error");
  const errorMessage = errorCode
    ? (OAUTH_ERROR_MESSAGES[errorCode] ?? "Terjadi kesalahan saat masuk dengan Google.")
    : null;

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-primary-default px-4 py-8 font-sans">
      <Card
        padding={0}
        border={false}
        shadow
        className="w-full max-w-[820px] rounded-2xl bg-white px-6 py-10 shadow-[0_18px_50px_rgba(10,36,68,0.22)] sm:px-12 sm:py-14"
      >
        {/* {isCheckingSession ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-text-paragraph">
            <Loader2 className="h-7 w-7 animate-spin text-primary-default" />
            <p className="text-sm">Memeriksa sesi akun...</p>
          </div>
        ) : ( */}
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

              <GoogleLoginButton buttonLabel={buttonLabel} />
              
            </div>
          </div>
        {/* )} */}
      </Card>
    </main>
  );
}
