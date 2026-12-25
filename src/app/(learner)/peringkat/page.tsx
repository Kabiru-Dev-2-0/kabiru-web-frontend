"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStudentProfile } from "@/components/auth/LearnerAuthGuard";
import DashboardWidgets from "@/components/dashboard/DashboardWidgets";
import { LeaderboardRow } from "@/components/peringkat/LeaderboardRow";
import { Podium } from "@/components/peringkat/Podium";
import { Button } from "@/components/ui/Button";
import ChatBubble from "@/components/ui/ChatBubble";
import { ApiError } from "@/lib/api/client";
import { formatPeringkatData } from "@/lib/peringkat";
import { peringkatService } from "@/services/peringkat.service";
import type { Leaderboard as LeaderboardItem } from "@/types/peringkat";

export default function Leaderboard() {
  const router = useRouter();
  const pathname = usePathname();
  const student = useStudentProfile();
  const [rawLeaderboard, setRawLeaderboard] = useState<LeaderboardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const isStudentLoading = Boolean(student?.loading);
  const hasNoRank = !isStudentLoading && student?.data?.rank === null;

  const loadLeaderboard = useCallback(async () => {
    setIsLoading(true);

    try {
      const response = await peringkatService.getPeringkat({ page: 1, limit: 20 });
      setRawLeaderboard(response.body.data ?? []);
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 500;
      if (status === 401) {
        router.replace("/401");
      } else if (status === 404) {
        router.replace("/404");
      } else {
        router.replace(`/500?from=${encodeURIComponent(pathname)}`);
      }
    } finally {
      setIsLoading(false);
    }
  }, [pathname, router]);

  useEffect(() => {
    if (isStudentLoading) return;
    if (hasNoRank) {
      setIsLoading(false);
      return;
    }

    void loadLeaderboard();
  }, [hasNoRank, isStudentLoading, loadLeaderboard]);

  const { topThree, leaderboards } = useMemo(
    () => formatPeringkatData(rawLeaderboard, student?.data),
    [rawLeaderboard, student?.data],
  );

  const isFetching = isLoading || isStudentLoading;

  return (
    <div className="grid grid-cols-12 gap-x-8 gap-y-8 items-start">
      {/* Baris 1 & 2 Kiri: Konten Peringkat */}
      {hasNoRank ? (
        <div className="col-span-8 row-start-1 row-span-2 min-w-0">
          <div className="bg-white p-12 rounded-2xl border border-dashed border-border-main flex flex-col items-center justify-center text-center gap-4 shadow-sm">
            <span className="text-5xl select-none">🏆</span>
            <p className="text-heading font-bold text-text-heading">
              Mulai mengerjakan untuk melihat papan peringkat
            </p>
            <Link href="/eksplorasi">
              <Button variant="primary">Mulai Belajar</Button>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Baris 1: Podium */}
          <div className="col-span-8 row-start-1 min-w-0">
            {isFetching ? (
              <div className="h-64 rounded-xl bg-white border border-border-main animate-pulse" />
            ) : topThree.length >= 3 ? (
              <Podium topUsers={topThree} />
            ) : null}
          </div>

          {/* Baris 2: Leaderboard */}
          <div className="col-span-8 row-start-2 min-w-0 space-y-4">
            {isFetching ? (
              <div className="flex flex-col gap-[14px]">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-14 rounded-lg bg-white border border-border-main animate-pulse"
                  />
                ))}
              </div>
            ) : leaderboards.length === 0 ? (
              <div className="bg-white p-8 rounded-xl border border-dashed border-border-main text-center text-paragraph text-text-paragraph-75">
                Belum ada data peringkat.
              </div>
            ) : (
              <div className="w-full flex flex-col gap-[14px]">
                {leaderboards.map((item) => (
                  <LeaderboardRow key={`${item.position}-${item.fullName}`} item={item} />
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Baris 1: AI Banner */}
      <div className="col-span-4 row-start-1 min-w-0">
        <div className="flex items-center gap-3">
          <ChatBubble
            variant="primary"
            placement="left"
            size="small"
            className="flex-1 min-w-0"
            contentClassName="w-full shadow-md"
          >
            <p className="text-sm leading-relaxed">
              Semangat! Terus kumpulkan EXP dan selesaikan tantanganmu untuk meningkatkan peringkatmu. 🚀
            </p>
          </ChatBubble>

          <div className="w-32 h-32 shrink-0 flex items-center justify-center">
            <span className="text-5xl select-none">🤖</span>
          </div>
        </div>
      </div>

      {/* Baris 2: Sidebar Widgets */}
      <DashboardWidgets hideRanking className="col-span-4 row-start-2 min-w-0 space-y-6" />
    </div>
  );
}
