"use client";

import { useStudentProfile } from "@/components/auth/LearnerAuthGuard";
import RankingWidget from "./RankingWidget";
import JourneyWidget from "./JourneyWidget";
import type { ChallengeData } from "@/types/dashboard";
import { progressPercent } from "@/lib/progress";
import ChallengeWidget from "./ChallengeWidget";

export interface DashboardWidgetsProps {
  hideRanking?: boolean;
  className?: string;
}

export default function DashboardWidgets({ hideRanking = false, className = "col-span-4 space-y-6" }: DashboardWidgetsProps) {
  const student = useStudentProfile();
  if (!student) return null;
  const { data, loading, failed, retry } = student;

  if (failed) {
    return (
      <aside className={className}>
        <div role="alert" className="rounded-xl border border-border-surface p-4 text-sm text-text-paragraph">
          <p>Statistik belajar belum bisa dimuat.</p>
          <button type="button" onClick={retry} className="mt-2 font-semibold text-primary-default hover:underline">
            Coba lagi
          </button>
        </div>
      </aside>
    );
  }
  if (!loading && !data) return null;

  const rankingData = data?.position ? { rank: data.position } : undefined;
  const challengeData = data?.challengesToday.items.map<ChallengeData>((mission) => ({
    title: mission.title,
    icon: "/icons/star.svg",
    variant: "fraction",
    current: mission.progress,
    total: mission.target,
  }));
  const exp = data?.exp;
  const total = Number(exp?.total ?? 0);
  const journeyData = exp?.currentLevel ? [{
    level: exp.currentLevel,
    icon: "/icons/paw.svg",
    percentage: exp.nextLevel ? progressPercent(total, total + exp.toNextLevel) : 100,
  }] : [];

  return (
    <aside className={className}>
      {/* Widget 1: Peringkat */}
      {!hideRanking && <RankingWidget data={rankingData} loading={loading} />}

      {/* Widget 2: Misi Harian */}
      <ChallengeWidget data={challengeData} loading={loading} />

      {/* Widget 3: Perjalananku */}
      <JourneyWidget data={journeyData} href="/eksplorasi" loading={loading} />
    </aside>
  );
}
