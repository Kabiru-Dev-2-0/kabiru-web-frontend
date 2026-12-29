"use client";

import * as React from "react";
import {
  ArrowRight,
  Award,
  Flame,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  TriangleAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  buildSandboxSrcdoc,
  createGameBridge,
  sendSubmitRequest,
  type CompleteMessagePayload,
} from "@/lib/game-bridge";
import {
  gameService,
  type GamePlayerPayload,
  type GameSubmissionResult,
} from "@/services/game.service";

export interface GameSandboxPlayerHandle {
  requestSubmit: () => Promise<GameSubmissionResult | null>;
}

export interface GameSandboxPlayerProps {
  kind: "quiz" | "side-quest";
  /** Wajib jika kind === "quiz" */
  testId?: string;
  /** Wajib jika kind === "side-quest" */
  challengeId?: string;
  payload: GamePlayerPayload;
  maxScoreOverride?: number | null;
  height?: number;
  /** Mode minimalis untuk tampilan Quiz distraction-free (menyembunyikan toolbar admin berat) */
  minimalChrome?: boolean;
  /** Sembunyikan modal skor setelah selesai (dipakai pada sesi Quiz multi-soal agar skor baru tampil di ringkasan akhir) */
  hideResultOverlay?: boolean;
  /** Mode submit dikontrol oleh tombol footer host (SDK v1.2) */
  externalSubmit?: boolean;
  playerRef?: React.Ref<GameSandboxPlayerHandle>;
  onCanSubmitChange?: (canSubmit: boolean) => void;
  onCapabilitiesChange?: (caps: { supportsExternalSubmit: boolean }) => void;
  nextButtonLabel?: string;
  onNext?: () => void;
  onSubmitted?: (result: GameSubmissionResult) => void;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function generateNonce(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `kabiru-lms-${crypto.randomUUID()}`;
  }
  return `kabiru-lms-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const emptySubscribe = () => () => {};

export function GameSandboxPlayer({
  kind,
  testId,
  challengeId,
  payload,
  maxScoreOverride,
  height = 480,
  minimalChrome = false,
  hideResultOverlay = false,
  externalSubmit = false,
  playerRef,
  onCanSubmitChange,
  onCapabilitiesChange,
  nextButtonLabel = "Lanjutkan",
  onNext,
  onSubmitted,
}: GameSandboxPlayerProps) {
  const iframeRef = React.useRef<HTMLIFrameElement | null>(null);
  const latestScoreRef = React.useRef<number | null>(null);
  const startedAtRef = React.useRef<number>(Date.now());
  const pendingSubmitResolveRef = React.useRef<
    ((res: GameSubmissionResult | null) => void) | null
  >(null);

  const isClient = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [nonce, setNonce] = React.useState<string>(() => generateNonce());
  const [reloadCount, setReloadCount] = React.useState(0);
  const [isReady, setIsReady] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [runtimeError, setRuntimeError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<GameSubmissionResult | null>(null);

  const effectiveMaxScore =
    typeof maxScoreOverride === "number" && maxScoreOverride > 0
      ? maxScoreOverride
      : payload.maxScore > 0
        ? payload.maxScore
        : 100;

  const customResultScreen = Boolean(
    (payload.manifest as Record<string, unknown> | null)?.custom_result_screen,
  );

  const virtualFiles = React.useMemo(
    () =>
      (payload.files ?? []).map((f) => ({
        relativePath: f.relativePath,
        content: f.content ?? "",
        mimeType: f.mimeType,
        isEntrypoint: f.isEntrypoint,
      })),
    [payload.files],
  );

  const srcdoc = React.useMemo(() => {
    if (!isClient) return "";
    return buildSandboxSrcdoc({
      files: virtualFiles,
      config: payload.config ?? {},
      maxScore: effectiveMaxScore,
      nonce,
      baseStorageUrl: payload.baseStorageUrl,
      externalSubmit,
    });
  }, [
    isClient,
    virtualFiles,
    payload.config,
    effectiveMaxScore,
    nonce,
    payload.baseStorageUrl,
    externalSubmit,
  ]);

  const handleRestart = React.useCallback(() => {
    setResult(null);
    setRuntimeError(null);
    setIsReady(false);
    latestScoreRef.current = null;
    startedAtRef.current = Date.now();
    setNonce(generateNonce());
    setReloadCount((c) => c + 1);
  }, []);

  const handleComplete = React.useCallback(
    async (msg: CompleteMessagePayload, replyResult: (res: GameSubmissionResult) => void) => {
      const rawMax = msg.rawMax && msg.rawMax > 0 ? msg.rawMax : effectiveMaxScore;
      const rawScore = clamp(
        msg.rawScore ?? msg.score ?? latestScoreRef.current ?? 0,
        0,
        rawMax,
      );
      const normalizedScore = Number(((rawScore / rawMax) * effectiveMaxScore).toFixed(2));
      const normalized100 = Number(((rawScore / rawMax) * 100).toFixed(2));

      const hostElapsedSeconds = Math.max(
        1,
        Math.round((Date.now() - startedAtRef.current) / 1000),
      );
      const effectiveDurationSeconds =
        typeof msg.durationSeconds === "number" && msg.durationSeconds > 0
          ? Math.round(msg.durationSeconds)
          : hostElapsedSeconds;

      setIsSubmitting(true);
      setRuntimeError(null);

      try {
        let serverResult: GameSubmissionResult;

        if (kind === "side-quest" && challengeId) {
          serverResult = await gameService.submitSideQuestGame(challengeId, {
            score: normalizedScore,
            rawScore,
            rawMax,
            ...(msg.unit ? { unit: msg.unit } : {}),
            durationSeconds: effectiveDurationSeconds,
            hintsUsed: msg.hintsUsed ?? 0,
            answers: msg.answers ?? {},
          });
        } else if (kind === "quiz" && testId) {
          serverResult = await gameService.submitQuizGame(testId, {
            score: normalized100,
            rawScore,
            rawMax,
            ...(msg.unit ? { unit: msg.unit } : {}),
            durationSeconds: effectiveDurationSeconds,
            hintsUsed: msg.hintsUsed ?? 0,
            answers: msg.answers ?? {},
          });
        } else {
          serverResult = {
            finalScore: normalizedScore,
            rawScore,
            rawMax,
            unit: msg.unit ?? null,
            passed: normalized100 >= 70,
            expEarned: 0,
            leveledUp: false,
            isPreview: true,
          };
        }

        setResult(serverResult);
        replyResult(serverResult);
        onSubmitted?.(serverResult);
        if (pendingSubmitResolveRef.current) {
          const resolve = pendingSubmitResolveRef.current;
          pendingSubmitResolveRef.current = null;
          resolve(serverResult);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Gagal menyimpan hasil permainan ke server.";
        setRuntimeError(message);

        const fallbackResult: GameSubmissionResult = {
          finalScore: normalizedScore,
          rawScore,
          rawMax,
          unit: msg.unit ?? null,
          passed: normalized100 >= 70,
          expEarned: 0,
          leveledUp: false,
          isPreview: true,
        };
        setResult(fallbackResult);
        replyResult(fallbackResult);
        if (pendingSubmitResolveRef.current) {
          const resolve = pendingSubmitResolveRef.current;
          pendingSubmitResolveRef.current = null;
          resolve(fallbackResult);
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [kind, testId, challengeId, effectiveMaxScore, onSubmitted],
  );

  React.useImperativeHandle(
    playerRef,
    () => ({
      requestSubmit: () => {
        if (result) {
          return Promise.resolve(result);
        }
        return new Promise<GameSubmissionResult | null>((resolve) => {
          const sent = sendSubmitRequest(iframeRef.current?.contentWindow ?? null, nonce);
          if (!sent) {
            resolve(null);
            return;
          }
          const timer = window.setTimeout(() => {
            if (pendingSubmitResolveRef.current) {
              pendingSubmitResolveRef.current = null;
              resolve(null);
            }
          }, 8000);
          pendingSubmitResolveRef.current = (res) => {
            window.clearTimeout(timer);
            resolve(res);
          };
        });
      },
    }),
    [nonce, result],
  );

  React.useEffect(() => {
    if (!isClient) return;
    latestScoreRef.current = null;

    const cleanup = createGameBridge({
      getFrameWindow: () => iframeRef.current?.contentWindow ?? null,
      nonce,
      getMaxScore: () => effectiveMaxScore,
      getConfig: () => payload.config ?? {},
      externalSubmit,
      onReady: () => {
        startedAtRef.current = Date.now();
        setIsReady(true);
      },
      onScore: (score) => {
        latestScoreRef.current = score;
      },
      onCapabilities: (caps) => {
        onCapabilitiesChange?.(caps);
      },
      onCanSubmitChange: (canSubmit) => {
        onCanSubmitChange?.(canSubmit);
      },
      onComplete: handleComplete,
      onError: (msg) => setRuntimeError(msg),
    });

    return cleanup;
  }, [
    isClient,
    nonce,
    effectiveMaxScore,
    payload.config,
    externalSubmit,
    handleComplete,
    onCapabilitiesChange,
    onCanSubmitChange,
  ]);

  return (
    <div className="flex flex-col gap-3">
      <div
        className={
          minimalChrome
            ? "flex flex-col gap-2.5"
            : "rounded-2xl border border-[#E8E8E8] bg-white p-4"
        }
      >
        {/* Toolbar Game (hanya tampil di mode standar seperti Side Quest, tanpa tombol Ulangi/Layar Penuh) */}
        {!minimalChrome && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF1F5] pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <ShieldCheck size={18} className="text-[#2370AF]" />
              <span className="text-sm font-bold text-[#11181C]">{payload.moduleName}</span>
              <Badge color={isReady ? "success-outline" : "warning-outline"} size="sm">
                {isSubmitting ? "Menyimpan Skor..." : isReady ? "Siap Dimainkan" : "Memuat Game..."}
              </Badge>
            </div>
          </div>
        )}

        {runtimeError && (
          <div className="mb-2 flex items-start gap-2 rounded-xl border border-[#F31260]/30 bg-[#FFF0F5] px-3.5 py-2.5 text-xs text-[#B21F26]">
            <TriangleAlert size={15} className="mt-0.5 shrink-0" />
            <span>{runtimeError}</span>
          </div>
        )}

        {/* Sandboxed Iframe */}
        <div
          className={
            minimalChrome
              ? "relative overflow-hidden rounded-2xl border border-[#E6EAF0] bg-white"
              : "relative overflow-hidden rounded-xl border border-[#E4E7EC] bg-[#F8FAFC]"
          }
        >
          {/* Indikator kecil saat menyimpan skor pada mode minimalChrome */}
          {minimalChrome && isSubmitting && (
            <div className="pointer-events-none absolute right-3 top-3 z-10">
              <span className="rounded-lg bg-[#277BC0] px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs">
                Menyimpan...
              </span>
            </div>
          )}

          {isClient ? (
            <iframe
              key={`${payload.versionId}-${reloadCount}`}
              ref={iframeRef}
              title={payload.moduleName}
              sandbox="allow-scripts"
              srcDoc={srcdoc}
              className="block w-full border-0 bg-white"
              style={{ height: `${height}px` }}
            />
          ) : (
            <div
              className="flex items-center justify-center text-xs text-[#606876]"
              style={{ height: `${height}px` }}
            >
              Menyiapkan sandbox permainan...
            </div>
          )}

          {/* Result Overlay jika game tidak pakai custom_result_screen dan tidak disembunyikan */}
          {result && !customResultScreen && !hideResultOverlay && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#11181C]/65 p-4 backdrop-blur-[2px]">
              <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#E8E8E8] bg-white p-6 text-center shadow-2xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E9F2F9] text-[#2370AF]">
                  <Trophy size={28} />
                </div>

                <div>
                  <Badge color={result.passed ? "success" : "warning"} size="sm">
                    {result.passed ? "Berhasil Diselesaikan!" : "Coba Lagi Yuk!"}
                  </Badge>
                  <h3 className="mt-2 font-['Encode_Sans'] text-xl font-bold text-[#11181C]">
                    Skor Kamu: {result.finalScore} / {result.maxScore ?? effectiveMaxScore}
                  </h3>
                  {result.bestScore !== undefined && (
                    <p className="mt-0.5 text-xs text-[#606876]">
                      Skor terbaik periode ini: <strong>{result.bestScore}</strong>
                    </p>
                  )}
                </div>

                {/* Reward EXP, Streak, & Level Up */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-xl bg-[#ECFDF5] px-3 py-1.5 text-xs font-bold text-[#008559]">
                    <Sparkles size={13} />
                    {result.expEarned > 0
                      ? `+${result.expEarned} EXP`
                      : "0 EXP (Sudah diklaim sebelumnya)"}
                  </span>

                  {typeof result.currentStreak === "number" && result.currentStreak > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-[#FFF7E6] px-3 py-1.5 text-xs font-bold text-[#B45309]">
                      <Flame size={13} />
                      Streak {result.currentStreak} Hari
                    </span>
                  )}
                </div>

                {result.leveledUp && result.currentLevel && (
                  <div className="rounded-xl border border-[#2370AF]/30 bg-[#F4F9FD] px-3 py-2 text-xs font-semibold text-[#1C5788]">
                    Selamat! Kamu naik ke Level <strong>{result.currentLevel.name}</strong>!
                  </div>
                )}

                {result.newlyAwardedBadges && result.newlyAwardedBadges.length > 0 && (
                  <div className="space-y-1.5 rounded-xl border border-[#F5A524]/30 bg-[#FFFBEB] p-3">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#92400E]">
                      Badge Baru Diraih!
                    </p>
                    <div className="flex flex-wrap justify-center gap-1.5">
                      {result.newlyAwardedBadges.map((b) => (
                        <span
                          key={b.id}
                          className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#B45309] shadow-xs"
                        >
                          <Award size={12} />
                          {b.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <Button
                    variant="primary-outline"
                    leftIcon={<RotateCcw size={14} />}
                    onClick={handleRestart}
                  >
                    Main Lagi
                  </Button>
                  {onNext && (
                    <Button
                      variant="primary"
                      rightIcon={<ArrowRight size={14} />}
                      onClick={onNext}
                    >
                      {nextButtonLabel}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
