import TopBar from "@/components/layout/TopBar";
import { LearnerAuthGuard } from "@/components/auth/LearnerAuthGuard";

import "highlight.js/styles/github-dark.css";

interface PracticeDetailLayoutProps {
  children: React.ReactNode;
}

export default function PracticeDetailLayout({ children }: PracticeDetailLayoutProps) {
  return (
    <LearnerAuthGuard>
      <div className="min-h-screen bg-[#FCFDFD]">
        <div className="fixed top-0 left-0 right-0 z-40">
          <TopBar />
        </div>

        <main className="min-w-0 pt-[81px]">{children}</main>
      </div>
    </LearnerAuthGuard>
  );
}
