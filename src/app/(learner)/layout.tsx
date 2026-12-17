import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import { LearnerAuthGuard } from "@/components/auth/LearnerAuthGuard";

export default function LearnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LearnerAuthGuard>
      <div className="flex min-h-screen bg-white">
        {/* Sidebar fixed di sebelah kiri (misal w-64) */}
        <Sidebar />

        {/* Area utama diberi padding kiri selebar Sidebar */}
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <main className="min-w-0 flex-1 p-10">
            {children}
          </main>
        </div>
      </div>
    </LearnerAuthGuard>
  );
}
