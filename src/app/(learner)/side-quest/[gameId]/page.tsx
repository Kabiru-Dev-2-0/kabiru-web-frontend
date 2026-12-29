"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Sparkles,
  Trophy,
} from "lucide-react";
import { GameSandboxPlayer } from "@/components/game/GameSandboxPlayer";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  gameService,
  type GamePlayerPayload,
  type GameSubmissionResult,
  type SideQuestChallenge,
} from "@/services/game.service";

const TIER_LABEL: Record<string, string> = {
  bronze: "Bronze",
  silver: "Silver",
  gold: "Gold",
};

export default function SideQuestPlayerPage() {
  const params = useParams<{ gameId: string }>();
  const router = useRouter();
  const challengeId = params?.gameId ?? "";

  const [quest, setQuest] = React.useState<SideQuestChallenge | null>(null);
  const [playerPayload, setPlayerPayload] = React.useState<GamePlayerPayload | null>(null);
  const [bestScore, setBestScore] = React.useState<number>(0);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!challengeId) return;
    const controller = new AbortController();
    let active = true;

    async function loadSideQuest() {
      try {
        const detail = await gameService.getSideQuestDetail(challengeId, controller.signal);
        if (!active) return;
        setQuest(detail);
        setBestScore(detail.progress?.bestValue ?? 0);

        if (!detail.gameModuleVersionId) {
          setError("Side Quest ini belum memiliki modul mini-game yang tertaut.");
          return;
        }

        const payload = await gameService.getGamePlayerPayload(
          detail.gameModuleVersionId,
          controller.signal,
        );
        if (active) setPlayerPayload(payload);
      } catch (err) {
        if (!active || controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Gagal memuat Side Quest Game.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadSideQuest();
    return () => {
      active = false;
      controller.abort();
    };
  }, [challengeId]);

  const handleSubmitted = React.useCallback((res: GameSubmissionResult) => {
    if (typeof res.bestScore === "number") {
      setBestScore((prev) => Math.max(prev, res.bestScore ?? 0));
    }
  }, []);

  if (isLoading) {
    return (
      <Card padding={40} className="border-[#E8E8E8] bg-white text-center text-sm text-[#606876]">
        Memuat Side Quest Mini-Game...
      </Card>
    );
  }

  if (error || !quest) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Link
          href="/side-quest"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#606876] no-underline hover:text-[#2370AF]"
        >
          <ArrowLeft size={14} />
          <span>Kembali ke Daftar Side Quest</span>
        </Link>
        <Card padding={32} className="space-y-3 border-[#F31260]/30 bg-[#FFF0F5] text-center">
          <p className="text-sm font-semibold text-[#B21F26]">
            {error ?? "Side Quest tidak ditemukan."}
          </p>
          <Button variant="primary-outline" onClick={() => router.push("/side-quest")}>
            Kembali ke Side Quest
          </Button>
        </Card>
      </div>
    );
  }

  const maxScore = quest.maxScore ?? playerPayload?.maxScore ?? 100;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E8E8] pb-4">
        <div className="space-y-1">
          <Link
            href="/side-quest"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#606876] no-underline hover:text-[#2370AF]"
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Daftar Side Quest</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-['Encode_Sans'] text-xl font-bold text-[#11181C]">
              {quest.title}
            </h1>
            <Badge color="primary-outline" size="sm">
              Side Quest Event
            </Badge>
          </div>
          {quest.description && (
            <p className="text-xs text-[#606876]">{quest.description}</p>
          )}
        </div>

        <div className="rounded-xl border border-[#E8E8E8] bg-[#FAFBFC] px-4 py-2 text-right">
          <p className="text-[11px] font-medium text-[#606876]">Skor Terbaikmu</p>
          <p className="font-['Encode_Sans'] text-base font-bold text-[#2370AF]">
            {bestScore} / {maxScore}
          </p>
        </div>
      </div>

      {/* Ringkasan Tier Hadiah */}
      <div className="grid gap-3 sm:grid-cols-3">
        {quest.tiers.map((tier) => {
          const unlocked = tier.isUnlocked || bestScore >= tier.threshold;
          return (
            <Card
              key={tier.id}
              padding={14}
              className={
                unlocked
                  ? "border-[#008559]/40 bg-[#ECFDF5]"
                  : "border-[#E8E8E8] bg-white"
              }
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#11181C]">
                  {unlocked ? (
                    <CheckCircle2 size={14} className="text-[#008559]" />
                  ) : (
                    <Trophy size={14} className="text-[#F5A524]" />
                  )}
                  {quest.tiers.length > 1 ? TIER_LABEL[tier.tier] : "Target Lulus"}
                </span>
                <span className="text-xs font-bold text-[#008559]">
                  <span className="inline-flex items-center gap-0.5">
                    <Sparkles size={11} />+{tier.rewardExp} EXP
                  </span>
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#606876]">
                Capai skor minimal <strong>{tier.threshold}</strong>
              </p>
              {tier.badge && (
                <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#FEF4E6] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                  <Award size={10} />
                  {tier.badge.name}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Sandboxed Game Player */}
      {playerPayload && (
        <GameSandboxPlayer
          kind="side-quest"
          challengeId={quest.id}
          payload={playerPayload}
          maxScoreOverride={maxScore}
          height={500}
          nextButtonLabel="Kembali ke Side Quest"
          onNext={() => router.push("/side-quest")}
          onSubmitted={handleSubmitted}
        />
      )}
    </div>
  );
}
