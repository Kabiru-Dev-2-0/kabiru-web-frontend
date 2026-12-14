import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { GoogleAuthCard } from "@/components/auth/GoogleAuthCard";

function LoginFallback() {
    return (
        <main className="flex min-h-screen w-full items-center justify-center bg-primary-default px-4 py-8">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
        </main>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<LoginFallback />}>
            <GoogleAuthCard
                mode="login"
                title="Masuk & Lanjutkan Belajarmu"
                subtitle="Akses kembali materi Koding dan Kecerdasan Artifisialmu dan lanjutkan belajar dengan cara yang menyenangkan."
                buttonLabel="Sign In with Google"
                footerText="Belum punya akun?"
                footerLinkLabel="Daftar"
                footerLinkHref="/register"
                illustrationSrc="/images/login-image.png"
                illustrationAlt="Ilustrasi robot Kabiru sedang membaca buku"
            />
        </Suspense>
    );
}
