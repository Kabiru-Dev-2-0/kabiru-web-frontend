"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Gamepad2,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import {
  GameSandboxPlayer,
  type GameSandboxPlayerHandle,
} from "@/components/game/GameSandboxPlayer";
import { Button } from "@/components/ui/Button";
import {
  gameService,
  type GamePlayerPayload,
  type GameSubmissionResult,
  type QuizItem,
} from "@/services/game.service";

const PASSING_AVERAGE_SCORE = 70;
const MAX_AUTO_RETRIES_PER_QUIZ = 1; // 1x pengulangan otomatis (total 2 kesempatan)
const TARGET_PACE_SECONDS_PER_QUIZ = 60;

interface QuizQueueItem {
  entryKey: string;
  quiz: QuizItem;
  attempt: number;
  isRetry: boolean;
}

function formatElapsedTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function BelajarQuizRunnerPage() {
  const params = useParams<{ materialId: string; lessonId: string }>();
  const router = useRouter();
  const topicId = params?.materialId ?? "";
  const lessonMaterialId = params?.lessonId ?? "";
  const backHref = topicId ? `/belajar/${topicId}` : "/belajar";
  const reviewMaterialHref = topicId ? `/eksplorasi/${topicId}` : "/eksplorasi";

  const [materialTitle, setMaterialTitle] = React.useState<string>("Quiz Interaktif");
  const [materialSummary, setMaterialSummary] = React.useState<string | null>(null);
  const [baseQuizzes, setBaseQuizzes] = React.useState<QuizItem[]>([]);
  const [queue, setQueue] = React.useState<QuizQueueItem[]>([]);
  const [queueIndex, setQueueIndex] = React.useState(0);

  const [resultsByEntryKey, setResultsByEntryKey] = React.useState<
    Record<string, GameSubmissionResult>
  >({});
  const [bestResultByQuizId, setBestResultByQuizId] = React.useState<
    Record<string, GameSubmissionResult>
  >({});

  const [showSummary, setShowSummary] = React.useState(false);
  const [initialStreak, setInitialStreak] = React.useState<number | null>(null);
  const [sessionElapsedSeconds, setSessionElapsedSeconds] = React.useState(0);
  const [quizElapsedSeconds, setQuizElapsedSeconds] = React.useState(0);
  const [canSubmitCurrent, setCanSubmitCurrent] = React.useState(false);
  const [supportsExternalSubmit, setSupportsExternalSubmit] = React.useState(false);
  const [isAdvancing, setIsAdvancing] = React.useState(false);
  const playerRef = React.useRef<GameSandboxPlayerHandle | null>(null);

  const [playerPayload, setPlayerPayload] = React.useState<GamePlayerPayload | null>(null);
  const [isLoadingQuizzes, setIsLoadingQuizzes] = React.useState(true);
  const [isLoadingPlayer, setIsLoadingPlayer] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const buildInitialQueue = React.useCallback((list: QuizItem[]): QuizQueueItem[] => {
    return list.map((q) => ({
      entryKey: `${q.id}::attempt-1`,
      quiz: q,
      attempt: 1,
      isRetry: false,
    }));
  }, []);

  // 1. Muat detail materi, daftar Quiz, & streak awal sebelum sesi dimulai
  React.useEffect(() => {
    if (!lessonMaterialId) return;
    const controller = new AbortController();
    let active = true;

    Promise.all([
      gameService.getMaterialDetail(lessonMaterialId, controller.signal).catch(() => null),
      gameService.getMaterialQuizzes(lessonMaterialId, controller.signal),
      gameService.getStudentStreak(controller.signal).catch(() => null),
    ])
      .then(([matDetail, quizList, streakBeforeSession]) => {
        if (!active) return;
        if (matDetail?.title) setMaterialTitle(matDetail.title);
        setMaterialSummary(matDetail?.summary?.trim() || null);
        setInitialStreak(streakBeforeSession);
        const sorted = [...quizList].sort((a, b) => a.number - b.number);
        setBaseQuizzes(sorted);
        setQueue(buildInitialQueue(sorted));
        setQueueIndex(0);
        setResultsByEntryKey({});
        setBestResultByQuizId({});
        setShowSummary(false);
        setSessionElapsedSeconds(0);
        setQuizElapsedSeconds(0);
      })
      .catch((err) => {
        if (!active || controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Gagal memuat daftar Quiz.");
      })
      .finally(() => {
        if (active) setIsLoadingQuizzes(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [lessonMaterialId, buildInitialQueue]);

  const activeEntry = queue[queueIndex] ?? null;
  const activeQuiz = activeEntry?.quiz ?? null;

  // 2. Muat payload Game Player ketika modul versi aktif berubah
  React.useEffect(() => {
    const versionId = activeQuiz?.gameModuleVersionId;
    if (!versionId) {
      setPlayerPayload(null);
      return;
    }

    const controller = new AbortController();
    let active = true;
    setIsLoadingPlayer(true);

    gameService
      .getGamePlayerPayload(versionId, controller.signal)
      .then((payload) => {
        if (active) setPlayerPayload(payload);
      })
      .catch((err) => {
        if (!active || controller.signal.aborted) return;
        setPlayerPayload(null);
        setError(err instanceof Error ? err.message : "Gagal memuat modul game untuk Quiz ini.");
      })
      .finally(() => {
        if (active) setIsLoadingPlayer(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [activeQuiz?.gameModuleVersionId]);

  const recordSubmission = React.useCallback(
    (entry: QuizQueueItem, res: GameSubmissionResult) => {
      setResultsByEntryKey((prev) => ({
        ...prev,
        [entry.entryKey]: res,
      }));

      setBestResultByQuizId((prev) => {
        const existing = prev[entry.quiz.id];
        if (!existing || res.finalScore >= existing.finalScore) {
          return { ...prev, [entry.quiz.id]: res };
        }
        return prev;
      });

      // Duolingo-style: jika skor belum tuntas (< 70) dan belum melebihi batas retry,
      // masukkan soal ke akhir antrean sebagai Sesi Perbaikan
      if (res.finalScore < PASSING_AVERAGE_SCORE && entry.attempt <= MAX_AUTO_RETRIES_PER_QUIZ) {
        const nextAttempt = entry.attempt + 1;
        const nextKey = `${entry.quiz.id}::attempt-${nextAttempt}`;
        setQueue((prev) => {
          if (prev.some((item) => item.entryKey === nextKey)) return prev;
          return [
            ...prev,
            {
              entryKey: nextKey,
              quiz: entry.quiz,
              attempt: nextAttempt,
              isRetry: true,
            },
          ];
        });
      }
    },
    [],
  );

  const handleSubmitted = React.useCallback(
    (res: GameSubmissionResult) => {
      if (!activeEntry) return;
      recordSubmission(activeEntry, res);
    },
    [activeEntry, recordSubmission],
  );

  const totalQueueSteps = queue.length;
  const answeredStepsCount = React.useMemo(
    () => queue.filter((item) => Boolean(resultsByEntryKey[item.entryKey])).length,
    [queue, resultsByEntryKey],
  );
  const allStepsAnswered = totalQueueSteps > 0 && answeredStepsCount === totalQueueSteps;
  const firstUnansweredIndex = React.useMemo(
    () => queue.findIndex((item) => !resultsByEntryKey[item.entryKey]),
    [queue, resultsByEntryKey],
  );

  const isLastStep = totalQueueSteps > 0 && queueIndex === totalQueueSteps - 1;
  const currentResult = activeEntry ? resultsByEntryKey[activeEntry.entryKey] ?? null : null;
  const isCurrentAnswered = Boolean(currentResult);

  // Reset timer & status submit saat berpindah entry antrean
  React.useEffect(() => {
    setQuizElapsedSeconds(0);
    setCanSubmitCurrent(false);
    setSupportsExternalSubmit(false);
    setIsAdvancing(false);
  }, [activeEntry?.entryKey]);

  // Timer sesi & per-soal di luar iframe
  React.useEffect(() => {
    if (isLoadingQuizzes || showSummary || totalQueueSteps === 0) return;
    const interval = window.setInterval(() => {
      setSessionElapsedSeconds((s) => s + 1);
      setQuizElapsedSeconds((s) => (isCurrentAnswered ? s : s + 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isLoadingQuizzes, showSummary, totalQueueSteps, isCurrentAnswered]);

  const pacePercent = Math.min(
    100,
    Math.round((quizElapsedSeconds / TARGET_PACE_SECONDS_PER_QUIZ) * 100),
  );
  const isOverPace = quizElapsedSeconds > TARGET_PACE_SECONDS_PER_QUIZ;

  // Agregasi murni 1 nilai akhir akumulasi dari seluruh quiz
  const sessionSummary = React.useMemo(() => {
    const allEntryResults = Object.values(resultsByEntryKey);
    const quizBestResults = baseQuizzes
      .map((q) => bestResultByQuizId[q.id])
      .filter((r): r is GameSubmissionResult => Boolean(r));

    if (quizBestResults.length === 0) {
      return {
        averageScore: 0,
        passed: false,
        totalExpEarned: 0,
        maxStreak: 0,
        leveledUpLevel: null as { id: string; name: string; minExp: number } | null,
        badges: [] as Array<{ id: string; code: string; name: string }>,
      };
    }

    const totalScore = quizBestResults.reduce((acc, r) => acc + (r.finalScore ?? 0), 0);
    const averageScore = Math.round(totalScore / baseQuizzes.length);
    const totalExpEarned = allEntryResults.reduce((acc, r) => acc + (r.expEarned ?? 0), 0);
    const maxStreak = allEntryResults.reduce(
      (acc, r) => Math.max(acc, r.currentStreak ?? 0),
      0,
    );
    const leveledUpEntry = [...allEntryResults]
      .reverse()
      .find((r) => r.leveledUp && r.currentLevel);

    const badgeMap = new Map<string, { id: string; code: string; name: string }>();
    for (const r of allEntryResults) {
      for (const b of r.newlyAwardedBadges ?? []) {
        badgeMap.set(b.id, b);
      }
    }

    return {
      averageScore,
      passed: averageScore >= PASSING_AVERAGE_SCORE,
      totalExpEarned,
      maxStreak,
      leveledUpLevel: leveledUpEntry?.currentLevel ?? null,
      badges: Array.from(badgeMap.values()),
    };
  }, [baseQuizzes, bestResultByQuizId, resultsByEntryKey]);

  const handlePrev = () => {
    if (queueIndex > 0) {
      setQueueIndex((i) => i - 1);
    }
  };

  const handleFooterPrimaryAction = async () => {
    if (isAdvancing) return;

    // Fase 1: Soal belum diperiksa → evaluasi di iframe & berhenti di sini agar siswa bisa baca feedback
    if (activeEntry && !isCurrentAnswered && supportsExternalSubmit) {
      if (!canSubmitCurrent) return;
      setIsAdvancing(true);
      try {
        const res = await playerRef.current?.requestSubmit();
        if (res) {
          recordSubmission(activeEntry, res);
        }
      } finally {
        setIsAdvancing(false);
      }
      return;
    }

    // Fase 2: Soal sudah diperiksa → lanjut ke langkah berikutnya (termasuk sesi perbaikan otomatis)
    if (!isLastStep) {
      setQueueIndex((i) => i + 1);
      return;
    }

    if (!allStepsAnswered && firstUnansweredIndex !== -1) {
      setQueueIndex(firstUnansweredIndex);
      return;
    }

    if (allStepsAnswered) {
      setShowSummary(true);
    } else {
      router.push(backHref);
    }
  };

  const handleRetryAll = () => {
    setQueue(buildInitialQueue(baseQuizzes));
    setQueueIndex(0);
    setResultsByEntryKey({});
    setBestResultByQuizId({});
    setShowSummary(false);
    setSessionElapsedSeconds(0);
    setQuizElapsedSeconds(0);
  };

  const needsCheckFirst =
    Boolean(activeEntry) && !isCurrentAnswered && supportsExternalSubmit;

  const isFooterButtonDisabled =
    isAdvancing ||
    (needsCheckFirst && !canSubmitCurrent) ||
    (!needsCheckFirst &&
      isLastStep &&
      !allStepsAnswered &&
      (firstUnansweredIndex === -1 || firstUnansweredIndex === queueIndex));

  const footerPrimaryLabel = isAdvancing
    ? "Memeriksa..."
    : needsCheckFirst
      ? "Periksa"
      : !isLastStep
        ? "Selanjutnya"
        : allStepsAnswered
          ? "Selesai"
          : firstUnansweredIndex !== -1 && firstUnansweredIndex !== queueIndex
            ? `Ke Soal #${firstUnansweredIndex + 1}`
            : "Selesai";

  const willQueueRetryForCurrent =
    Boolean(activeEntry && currentResult) &&
    (currentResult?.finalScore ?? 100) < PASSING_AVERAGE_SCORE &&
    (activeEntry?.attempt ?? 99) <= MAX_AUTO_RETRIES_PER_QUIZ;

  // Streak hanya tampil jika streak hari ini BARU menyala dari sesi quiz ini
  const streakIgnitedToday =
    initialStreak !== null && sessionSummary.maxStreak > initialStreak;

  const summaryHeadline =
    sessionSummary.averageScore >= 90
      ? "Excellent"
      : sessionSummary.averageScore >= PASSING_AVERAGE_SCORE
        ? "Great Job!"
        : "Terus Berlatih!";

  const summaryDescription =
    sessionSummary.averageScore >= 90
      ? `Kamu memahami materi ${materialTitle} dengan sangat baik! Pertahankan pemahamanmu untuk materi selanjutnya.`
      : sessionSummary.averageScore >= PASSING_AVERAGE_SCORE
        ? `Kamu sudah memahami materi ${materialTitle} dengan baik dan dinyatakan lulus quiz ini.`
        : `Skormu belum mencapai batas lulus (${PASSING_AVERAGE_SCORE}) pada materi ${materialTitle}. Yuk ulas materi atau coba quiz sekali lagi!`;

  // Layar Akhir — Clean Celebration Screen sesuai mockup Figma
  if (showSummary) {
    return (
      <div className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-y-auto bg-white px-6 py-10">
        <div className="mx-auto flex w-full max-w-[520px] flex-col items-center text-center">
          {/* Maskot Kabiru */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/Kabi.svg"
            alt="Maskot Kabiru"
            className="h-36 w-36 object-contain sm:h-40 sm:w-40"
          />

          {/* Skor Akhir Besar */}
          <p className="mt-5 font-['Encode_Sans'] text-5xl font-extrabold leading-none tabular-nums text-[#277BC0]">
            {sessionSummary.averageScore}
          </p>

          {/* Predikat */}
          <h1 className="mt-3 font-['Encode_Sans'] text-2xl font-extrabold text-[#11181C]">
            {summaryHeadline}
          </h1>

          {/* Deskripsi */}
          <p className="mt-2.5 max-w-[440px] text-[15px] leading-relaxed text-[#3A3F48]">
            {summaryDescription}
          </p>

          {/* Reward kondisional: Streak HANYA muncul jika baru menyala hari ini */}
          {(streakIgnitedToday ||
            sessionSummary.totalExpEarned > 0 ||
            sessionSummary.leveledUpLevel ||
            sessionSummary.badges.length > 0) && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {streakIgnitedToday && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/35 bg-[#FFF7E6] px-4 py-1.5 text-xs font-bold text-[#B45309]">
                  <Flame size={14} className="fill-[#F59E0B] text-[#F59E0B]" />
                  Streak {sessionSummary.maxStreak} Hari Menyala!
                </span>
              )}

              {sessionSummary.totalExpEarned > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#ECFDF5] px-4 py-1.5 text-xs font-bold text-[#008559]">
                  <Sparkles size={13} />+{sessionSummary.totalExpEarned} EXP
                </span>
              )}

              {sessionSummary.leveledUpLevel && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#277BC0]/30 bg-[#EDF5FC] px-4 py-1.5 text-xs font-bold text-[#1C5788]">
                  <Trophy size={13} />
                  Naik ke Level {sessionSummary.leveledUpLevel.name}
                </span>
              )}

              {sessionSummary.badges.map((b) => (
                <span
                  key={b.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F5A524]/35 bg-[#FFFBEB] px-3.5 py-1.5 text-xs font-bold text-[#B45309]"
                >
                  <Award size={13} />
                  {b.name}
                </span>
              ))}
            </div>
          )}

          {/* 2 Tombol Aksi persis Mockup Figma: [Ulas Materi]  [Lanjutkan] */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href={reviewMaterialHref}
              className="inline-flex min-w-[132px] items-center justify-center rounded-xl border border-[#D8DFE8] bg-white px-6 py-2.5 text-sm font-bold text-[#277BC0] no-underline shadow-[0_3px_0_0_#D8DFE8] transition-all hover:bg-[#F8FAFC] active:translate-y-[1px] active:shadow-[0_2px_0_0_#D8DFE8]"
            >
              Ulas Materi
            </Link>

            <button
              type="button"
              onClick={() => router.push(backHref)}
              className="inline-flex min-w-[132px] cursor-pointer items-center justify-center rounded-xl bg-[#277BC0] px-6 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_0_#1A5B92] transition-all hover:bg-[#216CA8] active:translate-y-[1px] active:shadow-[0_2px_0_0_#1A5B92]"
            >
              Lanjutkan
            </button>
          </div>

          {/* Opsi Ulangi Quiz halus jika belum lulus */}
          {!sessionSummary.passed && (
            <button
              type="button"
              onClick={handleRetryAll}
              className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#606876] transition-colors hover:text-[#277BC0]"
            >
              <RotateCcw size={13} />
              Ulangi Quiz
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-white">
      {/* Top Bar — [X]   [<] [=== --- ---] [>]   [1/5] */}
      <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#EAEDF1] bg-white px-5 sm:px-8">
        <Link
          href={backHref}
          aria-label="Tutup Quiz dan kembali ke Alur Belajar"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#F3F5F8] hover:text-[#11181C]"
        >
          <X size={22} strokeWidth={2.2} />
        </Link>

        {/* Segmented Progress Stepper (termasuk pil sesi perbaikan jika ada) */}
        <div className="flex max-w-[680px] flex-1 items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePrev}
            disabled={queueIndex <= 0}
            aria-label="Soal sebelumnya"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#277BC0] transition-colors hover:bg-[#EDF5FC] disabled:cursor-not-allowed disabled:text-[#CBD5E1] disabled:hover:bg-transparent"
          >
            <ChevronLeft size={20} strokeWidth={2.4} />
          </button>

          <div
            className="flex flex-1 items-center justify-center gap-2"
            role="tablist"
            aria-label="Progres soal quiz"
          >
            {totalQueueSteps > 0 ? (
              queue.map((item, idx) => {
                const isActive = idx === queueIndex;
                const isAnswered = Boolean(resultsByEntryKey[item.entryKey]);
                return (
                  <button
                    key={item.entryKey}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${item.isRetry ? "Perbaikan " : ""}Quiz ${item.quiz.number}`}
                    onClick={() => setQueueIndex(idx)}
                    className={[
                      "h-2.5 flex-1 max-w-[64px] min-w-[12px] cursor-pointer rounded-full transition-all",
                      isActive
                        ? item.isRetry
                          ? "bg-[#F59E0B]"
                          : "bg-[#277BC0]"
                        : isAnswered
                          ? item.isRetry
                            ? "bg-[#FBBF24]"
                            : "bg-[#65A6DA] hover:bg-[#277BC0]"
                          : item.isRetry
                            ? "bg-[#FDE68A] hover:bg-[#F59E0B]"
                            : "bg-[#E2E6EC] hover:bg-[#CBD5E1]",
                    ].join(" ")}
                  />
                );
              })
            ) : (
              <div className="h-2.5 w-32 rounded-full bg-[#E2E6EC]" />
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              if (queueIndex < totalQueueSteps - 1) {
                setQueueIndex((i) => i + 1);
              }
            }}
            disabled={totalQueueSteps === 0 || queueIndex >= totalQueueSteps - 1}
            aria-label="Soal berikutnya"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#277BC0] transition-colors hover:bg-[#EDF5FC] disabled:cursor-not-allowed disabled:text-[#CBD5E1] disabled:hover:bg-transparent"
          >
            <ChevronRight size={20} strokeWidth={2.4} />
          </button>
        </div>

        {/* Step Counter */}
        <div className="min-w-[44px] text-right font-['Encode_Sans'] text-base font-bold tabular-nums text-[#2370AF]">
          {totalQueueSteps > 0 ? `${queueIndex + 1}/${totalQueueSteps}` : "0/0"}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto px-4 py-7 sm:px-8">
        <div className="mx-auto w-full max-w-[780px] space-y-6">
          {/* Box "Tahukah Kamu?" dari Ringkasan Materi (material.summary) */}
          {materialSummary && (
            <section
              aria-label="Tahukah Kamu"
              className="relative mt-3 rounded-2xl border border-[#CDD2DA] bg-[#EAECEF] px-6 pb-5 pt-7"
            >
              <div className="absolute -top-4 left-5 inline-flex items-center gap-1.5 rounded-full bg-[#277BC0] px-4 py-1.5 text-sm font-bold text-white shadow-xs">
                <span aria-hidden="true">💡</span>
                <span>Tahukah Kamu?</span>
              </div>
              <p className="text-[15px] leading-relaxed font-medium text-[#11181C]">
                {materialSummary}
              </p>
            </section>
          )}

          {/* Banner Sesi Perbaikan ala Duolingo */}
          {activeEntry?.isRetry && (
            <div className="flex items-center gap-2.5 rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] px-4 py-3 text-xs font-semibold text-[#92400E]">
              <RotateCcw size={15} className="shrink-0 text-[#D97706]" />
              <span>
                Kesempatan Perbaikan — Ayo coba lagi soal yang sebelumnya belum tepat!
              </span>
            </div>
          )}

          {/* States: Loading / Error / Empty / Active Quiz */}
          {isLoadingQuizzes ? (
            <div className="rounded-2xl border border-[#E6EAF0] bg-[#F8FAFC] px-6 py-16 text-center text-sm text-[#606876]">
              Memuat daftar Quiz untuk materi ini...
            </div>
          ) : error ? (
            <div className="space-y-4 rounded-2xl border border-[#F31260]/30 bg-[#FFF0F5] px-6 py-10 text-center">
              <p className="text-sm font-semibold text-[#B21F26]">{error}</p>
              <Button variant="primary-outline" onClick={() => router.push(backHref)}>
                Kembali ke Belajar
              </Button>
            </div>
          ) : totalQueueSteps === 0 ? (
            <div className="space-y-3 rounded-2xl border border-[#E6EAF0] bg-[#F8FAFC] px-6 py-14 text-center">
              <Gamepad2 size={32} className="mx-auto text-[#94A3B8]" />
              <p className="text-base font-bold text-[#11181C]">
                Belum ada Quiz yang terpasang pada materi ini
              </p>
              <p className="text-xs text-[#606876]">
                Guru dapat menautkan modul mini-game dari Game Studio melalui Dashboard → Kurikulum → Quiz &amp; Game.
              </p>
              <div className="pt-2">
                <Link href={backHref} className="no-underline">
                  <Button variant="primary">Kembali ke Alur Belajar</Button>
                </Link>
              </div>
            </div>
          ) : (
            activeEntry &&
            activeQuiz && (
              <div className="space-y-4">
                {/* Instruksi / Prompt Soal di atas area game */}
                {(activeQuiz.prompt || activeQuiz.title) && (
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h1 className="font-['Encode_Sans'] text-base font-semibold leading-snug text-[#11181C] sm:text-[17px]">
                      {activeQuiz.prompt || activeQuiz.title}
                    </h1>
                    {isCurrentAnswered && (
                      <span
                        className={[
                          "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                          willQueueRetryForCurrent
                            ? "bg-[#FFFBEB] text-[#B45309]"
                            : "bg-[#ECFDF5] text-[#008559]",
                        ].join(" ")}
                      >
                        <CheckCircle2 size={13} />
                        {willQueueRetryForCurrent
                          ? "Akan diulang di akhir sesi"
                          : "Jawaban Tersimpan"}
                      </span>
                    )}
                  </div>
                )}

                {/* Timer Bar / Slider di luar iframe */}
                <div className="rounded-2xl border border-[#E6EAF0] bg-[#F8FAFC] px-4 py-3">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-[#334155]">
                      <Clock
                        size={14}
                        className={isOverPace ? "text-[#D97706]" : "text-[#277BC0]"}
                      />
                      <span>Waktu Soal Ini</span>
                      <span
                        className={[
                          "rounded-md px-2 py-0.5 font-bold tabular-nums",
                          isOverPace
                            ? "bg-[#FEF3C7] text-[#B45309]"
                            : "bg-[#EDF5FC] text-[#2370AF]",
                        ].join(" ")}
                      >
                        {formatElapsedTime(quizElapsedSeconds)}
                      </span>
                    </div>
                    <span className="font-medium tabular-nums text-[#606876]">
                      Total Sesi: {formatElapsedTime(sessionElapsedSeconds)}
                    </span>
                  </div>
                  <div
                    className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]"
                    role="progressbar"
                    aria-label="Indikator waktu pengerjaan soal"
                    aria-valuenow={pacePercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={[
                        "h-full rounded-full transition-all duration-500 ease-out",
                        isOverPace ? "bg-[#F59E0B]" : "bg-[#277BC0]",
                      ].join(" ")}
                      style={{ width: `${pacePercent}%` }}
                    />
                  </div>
                </div>

                {/* Area Mini-Game Interaktif */}
                {!activeQuiz.gameModuleVersionId ? (
                  <div className="rounded-2xl border border-[#E6EAF0] bg-[#F8FAFC] px-6 py-12 text-center text-xs text-[#606876]">
                    Soal Quiz ini belum ditautkan ke Modul Mini-Game di Game Studio.
                  </div>
                ) : isLoadingPlayer || !playerPayload ? (
                  <div className="rounded-2xl border border-[#E6EAF0] bg-[#F8FAFC] px-6 py-16 text-center text-xs text-[#606876]">
                    Memuat modul mini-game interaktif...
                  </div>
                ) : (
                  <GameSandboxPlayer
                    key={activeEntry.entryKey}
                    playerRef={playerRef}
                    kind="quiz"
                    testId={activeQuiz.id}
                    payload={playerPayload}
                    maxScoreOverride={activeQuiz.gameModule?.maxScore ?? playerPayload.maxScore}
                    height={460}
                    minimalChrome
                    hideResultOverlay
                    externalSubmit
                    onCanSubmitChange={setCanSubmitCurrent}
                    onCapabilitiesChange={(caps) =>
                      setSupportsExternalSubmit(caps.supportsExternalSubmit)
                    }
                    onSubmitted={handleSubmitted}
                  />
                )}
              </div>
            )
          )}
        </div>
      </main>

      {/* Bottom Bar — Maskot Kabi di kiri, tombol aksi primer di kanan */}
      <footer className="flex h-[74px] shrink-0 items-center justify-between border-t border-[#EAEDF1] bg-white px-6 sm:px-10">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/Kabi.svg"
            alt="Maskot Kabiru"
            className="h-12 w-12 shrink-0 object-contain"
          />
          <div className="hidden sm:block">
            <p className="text-xs font-bold text-[#11181C]">{materialTitle}</p>
            <p className="text-[11px] text-[#606876]">
              {isCurrentAnswered
                ? willQueueRetryForCurrent
                  ? "Soal ini akan muncul lagi di akhir sesi — klik Selanjutnya"
                  : `Jawaban diperiksa — klik ${isLastStep && allStepsAnswered ? "Selesai" : "Selanjutnya"} untuk lanjut`
                : activeEntry?.isRetry
                  ? `Sesi Perbaikan • Soal #${activeEntry.quiz.number}`
                  : activeQuiz
                    ? `Quiz #${activeQuiz.number} • ${answeredStepsCount}/${totalQueueSteps} selesai`
                    : "Quiz Interaktif Kabiru"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleFooterPrimaryAction()}
          disabled={isFooterButtonDisabled}
          title={
            isFooterButtonDisabled
              ? "Pilih atau lengkapi jawaban terlebih dahulu"
              : undefined
          }
          className="cursor-pointer rounded-xl bg-[#277BC0] px-6 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_0_#1A5B92] transition-all hover:bg-[#216CA8] active:translate-y-[1px] active:shadow-[0_2px_0_0_#1A5B92] disabled:cursor-not-allowed disabled:bg-[#CBD5E1] disabled:text-[#64748B] disabled:shadow-none disabled:hover:bg-[#CBD5E1]"
        >
          {footerPrimaryLabel}
        </button>
      </footer>
    </div>
  );
}
