"use client";

import { googleMFA, logout } from "@/lib/auth";
import { authService } from "@/services/auth.service";
import { useGoogleLogin } from "@react-oauth/google";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useState } from "react";

interface Props {
  buttonLabel: string;
}

function GoogleLogoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
      <path fill="#34A853" d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.73-2.46 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.14H1.03v3.14C3.04 21.14 7.2 24 12 24Z" />
      <path fill="#FBBC05" d="M5.03 14.01A7.18 7.18 0 0 1 4.65 12c0-.7.13-1.38.38-2.01V6.85H1.03A11.97 11.97 0 0 0 0 12c0 1.93.46 3.76 1.03 5.15l4-3.14Z" />
      <path fill="#EA4335" d="M12 4.85c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.2 0 3.04 2.86 1.03 6.85l4 3.14c.98-2.95 3.73-5.14 6.97-5.14Z" />
    </svg>
  );
}

export default function GoogleLoginButton({ buttonLabel }: Props) {
  const router = useRouter();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useLayoutEffect(() => {
    return () => setIsRedirecting(false);
  }, []);

  const login = useGoogleLogin({
    flow: "auth-code",

    onSuccess: async (response) => {
      try {
        const route = await googleMFA(response);
        if (route) {
          router.replace(route);
          return;
        }
        setIsRedirecting(false);
      } catch {
        setIsRedirecting(false);
        router.replace("/login?error=google_auth_failed");
      }
    },
    onError: async () => {
      setIsRedirecting(false);
      await logout();
      router.replace("/login?error=google_auth_failed");
    },
    // popup ditutup atau diblokir browser
    onNonOAuthError: () => setIsRedirecting(false),
  });

  const handleGoogleLogin = () => {
    if (isRedirecting) return;
    setIsRedirecting(true);
    login();
  };

  return (
    <button
      type="button"
      onClick={handleGoogleLogin}
      disabled={isRedirecting}
      className="mt-7 inline-flex w-full max-w-[270px] cursor-pointer items-center justify-center gap-3 rounded-lg border border-primary-active bg-white px-6 py-2.5 text-sm font-medium text-text-heading shadow-xs transition-colors hover:bg-[#F3F8FD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-default disabled:cursor-not-allowed disabled:opacity-70"
    >
      {isRedirecting ? <Loader2 className="h-5 w-5 animate-spin text-primary-default" /> : <GoogleLogoIcon />}
      <span>{isRedirecting ? "Mengalihkan..." : buttonLabel}</span>
    </button>
  );
}
