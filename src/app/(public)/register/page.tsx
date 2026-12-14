import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { GoogleAuthCard } from "@/components/auth/GoogleAuthCard";

function RegisterFallback() {
    return (
        <main className="flex min-h-screen w-full items-center justify-center bg-primary-default px-4 py-8">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
        </main>
    );
}

export default function RegisterPage() {
    return (
        <Suspense fallback={<RegisterFallback />}>
            <GoogleAuthCard
                mode="register"
                title="Daftar & Mulai Petualanganmu!"
                subtitle="Belajar Koding dan Kecerdasan Artifisial dengan seru tanpa ribet. Yuk buat akunmu dan mulai eksplor!"
                buttonLabel="Sign Up with Google"
                footerText="Sudah punya akun?"
                footerLinkLabel="Masuk"
                footerLinkHref="/login"
                illustrationSrc="/images/regis-image.png"
                illustrationAlt="Ilustrasi robot Kabiru menunjuk diagram alur"
            />
        </Suspense>
    );
}
