"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { clearAuthSession } from "@/lib/auth";

export default function LogoutPage() {
  const router = useRouter();

  React.useEffect(() => {
    clearAuthSession();
    router.replace("/login");
  }, [router]);

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-primary-default px-4 font-sans text-white">
      <Loader2 className="h-8 w-8 animate-spin" />
      <p className="mt-3 text-sm">Mengakhiri sesi akun...</p>
    </main>
  );
}
