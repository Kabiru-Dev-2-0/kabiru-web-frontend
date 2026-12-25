import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import { LearnerAuthGuard } from "@/components/auth/LearnerAuthGuard";

export default function LearnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      }
    >
      <LearnerAuthGuard>
        <div className="flex min-h-screen bg-white">
          {/* Sidebar di sebelah kiri */}
          <Sidebar />

          {/* Area utama di sebelah kanan */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* TopBar berada di luar main dan tanpa padding konten */}
            <TopBar />

            {/* Konten halaman dengan padding 40px */}
            <main className="min-w-0 flex-1 p-10">{children}</main>
          </div>
        </div>
      </LearnerAuthGuard>
    </Suspense>
  );
}