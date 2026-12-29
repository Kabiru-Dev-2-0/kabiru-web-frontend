"use client";

import * as React from "react";
import Link from "next/link";
import {
  Award,
  Calendar,
  CheckCircle2,
  Gamepad2,
  Play,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useProfile } from "@/components/auth/LearnerAuthGuard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { gameService, type SideQuestChallenge } from "@/services/game.service";

const PERIOD_LABELS: Record<string, string> = {
  daily: "Harian",
  weekly: "Mingguan",
  monthly: "Bulanan",
  event: "Event Terbatas",
  permanent: "Permanen",
};

const TIER_LABEL: Record<string, string> = {
  bronze: "Bronze",
  silver: "Silver",
  gold: "Gold",
};

function formatDateRange(startsAt?: string | null, endsAt?: string | null): string | null {
  if (!startsAt && !endsAt) return null;
  const fmt = (val: string) =>
    new Date(val).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  if (startsAt && endsAt) return `${fmt(startsAt)} – ${fmt(endsAt)}`;
  if (startsAt) return `Mulai ${fmt(startsAt)}`;
  return `Sampai ${fmt(endsAt!)}`;
}

export default function SideQuestHubPage() {
  const { educationLevel } = useProfile();
  const [quests, setQuests] = React.useState<SideQuestChallenge[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    let active = true;

    gameService
      .getSideQuestChallenges(educationLevel ?? "SMA", controller.signal)
      .then((list) => {
        if (active) setQuests(list);
      })
      .catch((err) => {
        if (!active || controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Gagal memuat daftar Side Quest Game.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [educationLevel]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E8E8E8] pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge color="primary-outline" size="sm">
              Event Mini-Game Kabiru
            </Badge>
            <Badge color="accent-outline" size="sm">
              Jenjang {educationLevel ?? "SMA"}
            </Badge>
          </div>
          <h1 className="font-['Encode_Sans'] text-2xl font-bold text-[#11181C]">
            Side Quest &amp; Event Game
          </h1>
          <p className="text-sm text-[#606876]">
            Mainkan tantangan mini-game seru untuk meraih bonus EXP tambahan dan koleksi Badge eksklusif!
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-[#E8E8E8] bg-[#FAFBFC] px-4 py-2 text-xs font-semibold text-[#11181C]">
          <Trophy size={16} className="text-[#F5A524]" />
          <span>{quests.length} Event Aktif</span>
        </div>
      </div>

      {/* Konten Daftar Side Quest */}
      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2].map((skeleton) => (
            <Card key={skeleton} padding={24} className="h-56 animate-pulse border-[#E8E8E8] bg-[#F8FAFC]">
              <div className="h-5 w-1/2 rounded bg-[#E4E7EC]" />
              <div className="mt-3 h-3 w-3/4 rounded bg-[#E4E7EC]" />
              <div className="mt-6 h-16 rounded-xl bg-[#EEF1F5]" />
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card padding={32} className="border-[#F31260]/30 bg-[#FFF0F5] text-center">
          <p className="text-sm font-semibold text-[#B21F26]">{error}</p>
        </Card>
      ) : quests.length === 0 ? (
        <Card padding={48} className="space-y-3 border-[#E8E8E8] bg-white text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E9F2F9] text-[#2370AF]">
            <Gamepad2 size={28} />
          </div>
          <h2 className="font-['Encode_Sans'] text-lg font-bold text-[#11181C]">
            Belum ada Event Side Quest aktif saat ini
          </h2>
          <p className="mx-auto max-w-md text-xs leading-relaxed text-[#606876]">
            Nantikan tantangan mini-game baru dari guru atau tim Kabiru untuk mendapatkan bonus EXP dan Badge spesial!
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {quests.map((quest) => {
            const maxScore = quest.maxScore ?? 100;
            const bestScore = quest.progress?.bestValue ?? 0;
            const pct = Math.min(100, Math.round((bestScore / Math.max(1, maxScore)) * 100));
            const totalMaxExp = quest.tiers.reduce((acc, t) => acc + t.rewardExp, 0);
            const dateRange = formatDateRange(quest.startsAt, quest.endsAt);

            return (
              <Card
                key={quest.id}
                padding={22}
                className="flex flex-col justify-between gap-4 border-[#E8E8E8] bg-white transition-colors hover:border-[#2370AF]/50"
              >
                <div className="space-y-3">
                  {/* Top Info */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2370AF] text-white">
                        <Gamepad2 size={20} />
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-['Encode_Sans'] text-base font-bold leading-snug text-[#11181C]">
                          {quest.title}
                        </h2>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge color="primary-outline" size="sm">
                            {PERIOD_LABELS[quest.period ?? "event"] ?? quest.period}
                          </Badge>
                          <Badge color="success-outline" size="sm">
                            <span className="inline-flex items-center gap-1">
                              <Sparkles size={11} />
                              Hingga +{totalMaxExp} EXP
                            </span>
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  {quest.description && (
                    <p className="text-xs leading-relaxed text-[#606876]">{quest.description}</p>
                  )}

                  {dateRange && (
                    <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F9FD] px-2.5 py-1 text-[11px] font-semibold text-[#1C5788]">
                      <Calendar size={12} />
                      <span>Periode: {dateRange}</span>
                    </div>
                  )}

                  {/* Progress Skor Terbaik */}
                  <div className="space-y-1.5 rounded-xl border border-[#ECEEF2] bg-[#FAFBFC] p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#3A3F48]">Skor Terbaikmu</span>
                      <span className="font-bold text-[#2370AF]">
                        {bestScore} / {maxScore}
                      </span>
                    </div>
                    <ProgressBar value={pct} />
                  </div>

                  {/* Daftar Target Tier & Hadiah */}
                  <div className="space-y-1.5">
                    {quest.tiers.map((tier) => {
                      const unlocked = tier.isUnlocked || bestScore >= tier.threshold;
                      return (
                        <div
                          key={tier.id}
                          className={[
                            "flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-1.5 text-xs",
                            unlocked
                              ? "border-[#008559]/30 bg-[#ECFDF5]"
                              : "border-[#ECEEF2] bg-white",
                          ].join(" ")}
                        >
                          <div className="flex items-center gap-2">
                            {unlocked ? (
                              <CheckCircle2 size={14} className="text-[#008559]" />
                            ) : (
                              <Trophy size={13} className="text-[#94A3B8]" />
                            )}
                            <span className="font-semibold text-[#11181C]">
                              {quest.tiers.length > 1 ? `${TIER_LABEL[tier.tier]} • ` : ""}
                              Skor ≥ {tier.threshold}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-[#008559]">+{tier.rewardExp} EXP</span>
                            {tier.badge && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF4E6] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                                <Award size={10} />
                                {tier.badge.name}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Link href={`/side-quest/${encodeURIComponent(quest.id)}`} className="no-underline">
                  <Button variant="primary" fullWidth leftIcon={<Play size={15} fill="currentColor" />}>
                    {bestScore > 0 ? "Mainkan Lagi" : "Mainkan Side Quest"}
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
