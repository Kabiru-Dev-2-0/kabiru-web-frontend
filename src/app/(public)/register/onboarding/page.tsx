"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InputField } from "@/components/ui/InputField";
import { Stepper } from "@/components/ui/Stepper";
import {
  AVATAR_OPTIONS,
  ApiClientError,
  checkUsernameAvailability,
  clearAuthSession,
  fetchMyProfile,
  getAccessToken,
  updateOnboardingStep,
  validateUsernameFormat,
  type OnboardingStep,
  type SmaGrade,
  type UserProfile,
} from "@/lib/auth";

const GRADE_OPTIONS: ReadonlyArray<{ value: SmaGrade; label: string }> = [
  { value: "10", label: "Kelas 10" },
  { value: "11", label: "Kelas 11" },
  { value: "12", label: "Kelas 12" },
];

function computeMaxUnlockedStep(params: {
  schoolName: string;
  grade: SmaGrade | null;
  username: string;
}): OnboardingStep {
  if (!params.schoolName.trim()) return 1;
  if (!params.grade) return 2;
  if (!params.username.trim()) return 3;
  return 4;
}

export default function RegisterOnboardingPage() {
  const router = useRouter();

  const [isInitializing, setIsInitializing] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [currentStep, setCurrentStep] = React.useState<OnboardingStep>(1);
  const [schoolName, setSchoolName] = React.useState("");
  const [grade, setGrade] = React.useState<SmaGrade | null>(null);
  const [username, setUsername] = React.useState("");
  const [avatarUrl, setAvatarUrl] = React.useState<string>(AVATAR_OPTIONS[0]);

  const [stepError, setStepError] = React.useState<string | null>(null);
  const [isCheckingUsername, setIsCheckingUsername] = React.useState(false);
  const [usernameAvailable, setUsernameAvailable] = React.useState<
    boolean | null
  >(null);

  const maxUnlockedStep = React.useMemo(
    () =>
      Math.max(
        currentStep,
        computeMaxUnlockedStep({ schoolName, grade, username }),
      ) as OnboardingStep,
    [currentStep, schoolName, grade, username],
  );

  React.useEffect(() => {
    let active = true;

    async function loadOnboardingState() {
      const token = getAccessToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const profile: UserProfile = await fetchMyProfile();
        if (!active) return;

        if (profile.onboardingCompleted) {
          router.replace("/dashboard");
          return;
        }

        setSchoolName(profile.schoolName ?? "");
        setGrade(profile.grade ?? null);
        setUsername(profile.username ?? "");
        setAvatarUrl(profile.avatarUrl || AVATAR_OPTIONS[0]);
        setCurrentStep(profile.onboardingStep ?? 1);
      } catch {
        clearAuthSession();
        if (active) router.replace("/login");
      } finally {
        if (active) setIsInitializing(false);
      }
    }

    void loadOnboardingState();
    return () => {
      active = false;
    };
  }, [router]);

  const handleUsernameChange = (nextValue: string) => {
    setUsername(nextValue);

    if (!nextValue) {
      setStepError(null);
      setUsernameAvailable(null);
      setIsCheckingUsername(false);
      return;
    }

    const format = validateUsernameFormat(nextValue);
    if (!format.valid) {
      setStepError(format.reason ?? "Username tidak valid.");
      setUsernameAvailable(false);
      setIsCheckingUsername(false);
      return;
    }

    setStepError(null);
    setUsernameAvailable(null);
    setIsCheckingUsername(true);
  };

  // Debounced availability check on Step 3 when username format is valid
  React.useEffect(() => {
    if (currentStep !== 3 || !username) return;
    if (!validateUsernameFormat(username).valid) return;

    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        const result = await checkUsernameAvailability(username);
        if (cancelled) return;
        if (!result.valid || !result.available) {
          setStepError(
            result.reason ??
            "Oops, username ini sudah dipakai orang lain. Silakan pilih username lain.",
          );
          setUsernameAvailable(false);
        } else {
          setStepError(null);
          setUsernameAvailable(true);
        }
      } catch {
        if (!cancelled) {
          setUsernameAvailable(null);
        }
      } finally {
        if (!cancelled) setIsCheckingUsername(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [currentStep, username]);

  const handleStepperChange = (nextZeroBasedStep: number) => {
    const nextStep = (nextZeroBasedStep + 1) as OnboardingStep;
    if (nextStep < 1 || nextStep > maxUnlockedStep) return;

    setStepError(null);
    setCurrentStep(nextStep);
    void updateOnboardingStep({ activeStep: nextStep }).catch(() => {
      // Non-blocking sync when stepping back/forward
    });
  };

  const handleSubmitStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setStepError(null);

    if (currentStep === 1) {
      const trimmed = schoolName.trim();
      if (trimmed.length < 3) {
        setStepError("Asal sekolah wajib diisi minimal 3 karakter.");
        return;
      }

      setIsSubmitting(true);
      try {
        const updated = await updateOnboardingStep({
          step: 1,
          schoolName: trimmed,
        });
        setSchoolName(updated.schoolName ?? trimmed);
        setCurrentStep(2);
      } catch (err) {
        setStepError(
          err instanceof ApiClientError
            ? err.message
            : "Gagal menyimpan asal sekolah.",
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (currentStep === 2) {
      if (!grade) {
        setStepError("Silakan pilih jenjang kelas terlebih dahulu.");
        return;
      }

      setIsSubmitting(true);
      try {
        const updated = await updateOnboardingStep({
          step: 2,
          grade,
        });
        setGrade(updated.grade ?? grade);
        setCurrentStep(3);
      } catch (err) {
        setStepError(
          err instanceof ApiClientError
            ? err.message
            : "Gagal menyimpan jenjang kelas.",
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (currentStep === 3) {
      const format = validateUsernameFormat(username);
      if (!format.valid) {
        setStepError(format.reason ?? "Username tidak valid.");
        return;
      }

      if (usernameAvailable === false) {
        setStepError(
          stepError ??
          "Oops, username ini sudah dipakai orang lain. Silakan pilih username lain.",
        );
        return;
      }

      setIsSubmitting(true);
      try {
        const updated = await updateOnboardingStep({
          step: 3,
          username,
        });
        setUsername(updated.username ?? username);
        setCurrentStep(4);
      } catch (err) {
        setStepError(
          err instanceof ApiClientError
            ? err.message
            : "Gagal menyimpan username.",
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (currentStep === 4) {
      setIsSubmitting(true);
      try {
        await updateOnboardingStep({
          step: 4,
          avatarUrl: avatarUrl || AVATAR_OPTIONS[0],
          complete: true,
        });
        router.replace("/dashboard");
      } catch (err) {
        setStepError(
          err instanceof ApiClientError
            ? err.message
            : "Gagal menyelesaikan registrasi.",
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (isInitializing) {
    return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-primary-default px-4 font-sans text-white">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="mt-3 text-sm text-white/90">
          Memuat data pendaftaranmu...
        </p>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-primary-default font-sans">
      {/* Header putih dengan Stepper */}
      <header className="w-full bg-white px-4 py-6 shadow-xs sm:py-8">
        <div className="mx-auto w-full max-w-[440px]">
          <Stepper
            totalSteps={4}
            value={currentStep - 1}
            onChange={handleStepperChange}
            fillCompleted
            navVariant="chevron"
            maxClickableStep={maxUnlockedStep - 1}
            activeColor="#277BC0"
            inactiveColor="#E4E4E7"
            navSize={22}
            trackHeight={8}
            trackGap={10}
            navGap={16}
            ariaLabel="Tahapan pendaftaran akun Kabiru"
          />
        </div>
      </header>

      {/* Area biru utama */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10">
        <h1 className="mb-6 text-center text-xl font-bold text-white sm:text-2xl">
          Yuk lengkapi beberapa hal dulu!
        </h1>

        <Card
          padding={0}
          border={false}
          shadow
          className="w-full max-w-[440px] rounded-xl bg-white p-6 shadow-[0_14px_40px_rgba(10,36,68,0.2)] sm:p-7"
        >
          <form onSubmit={handleSubmitStep} className="flex flex-col gap-5 p-6">
            {currentStep === 1 && (
              <div className="flex flex-col items-center gap-3">
                <label
                  htmlFor="onboarding-school"
                  className="text-center text-sm font-medium text-text-heading"
                >
                  Asal Sekolahmu di Mana?
                </label>

                <InputField
                  id="onboarding-school"
                  fullWidth
                  placeholder="SMA Alfa Centauri"
                  value={schoolName}
                  onChange={(e) => {
                    setSchoolName(e.target.value);
                    if (stepError) setStepError(null);
                  }}
                  state={stepError ? "error" : "default"}
                  errorMessage={stepError ?? undefined}
                  containerClassName="items-center"
                  inputWrapperClassName={
                    stepError
                      ? ""
                      : "border-transparent focus-within:border-primary-active focus-within:bg-white focus-within:shadow-none bg-[#F4F4F5]!"
                  }
                  messageClassName="text-center"
                  className="py-0.5 text-center text-sm text-[#111827] placeholder:text-text-paragraph-75"
                />
              </div>
            )}

            {currentStep === 2 && (
              <div className="flex flex-col items-center gap-3">
                <p className="text-center text-sm font-medium text-text-heading">
                  Kamu Saat Ini di Jenjang Apa?
                </p>

                <div className="grid w-full grid-cols-3 gap-3">
                  {GRADE_OPTIONS.map((option) => {
                    const isSelected = grade === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          setGrade(option.value);
                          if (stepError) setStepError(null);
                        }}
                        aria-pressed={isSelected}
                        className={[
                          "cursor-pointer rounded-lg px-3 py-2.5 text-center text-sm transition-all",
                          isSelected
                            ? "border-2 border-primary-default bg-white font-semibold text-[#111827] shadow-xs"
                            : "border border-border-surface bg-white font-normal text-text-heading hover:border-primary-active",
                        ].join(" ")}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>

                {stepError && (
                  <p className="text-center text-xs text-error-default">
                    {stepError}
                  </p>
                )}
              </div>
            )}

            {currentStep === 3 && (
              <div className="flex flex-col items-center gap-2.5">
                <label
                  htmlFor="onboarding-username"
                  className="text-center text-sm font-medium text-text-heading"
                >
                  Buat Username kamu
                </label>

                <div className="w-full">
                  <div
                    className={[
                      "flex w-full items-center rounded-lg px-3 py-2.5 transition-colors",
                      stepError
                        ? "border-2 border-error-active bg-white"
                        : "border border-transparent bg-bg-light focus-within:border-primary-active focus-within:bg-white",
                    ].join(" ")}
                  >
                    <input
                      id="onboarding-username"
                      type="text"
                      value={username}
                      onChange={(e) => handleUsernameChange(e.target.value)}
                      placeholder="coupsbby"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      maxLength={20}
                      aria-invalid={Boolean(stepError) || undefined}
                      className="w-full border-0 bg-transparent text-center text-sm text-[#111827] outline-none placeholder:text-text-paragraph-75"
                    />
                  </div>

                  {stepError ? (
                    <p className="mt-2 text-center text-xs text-error-default">
                      {stepError}
                    </p>
                  ) : (
                    <p className="mt-2 text-center text-[11px] text-text-paragraph-75">
                      {isCheckingUsername
                        ? "Memeriksa ketersediaan username..."
                        : "Gunakan 4-10 karakter tanpa spasi"}
                    </p>
                  )}
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="flex flex-col items-center gap-3">
                <p className="text-center text-sm font-medium text-text-heading">
                  Pilih Avatar Kamu
                </p>

                <div className="grid w-full grid-cols-6 gap-2.5">
                  {AVATAR_OPTIONS.map((src, index) => {
                    const isSelected = avatarUrl === src;
                    return (
                      <button
                        key={src}
                        type="button"
                        onClick={() => {
                          setAvatarUrl(src);
                          if (stepError) setStepError(null);
                        }}
                        aria-label={
                          index === 0 ? "Avatar default" : `Avatar ${index}`
                        }
                        aria-pressed={isSelected}
                        className={[
                          "flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg p-1 transition-all",
                          isSelected
                            ? "border-2 border-primary-default bg-[#EDF5FC] ring-2 ring-primary-active/30"
                            : "border border-neutral-200 bg-white hover:border-primary-active",
                        ].join(" ")}
                      >
                        <Image
                          src={src}
                          alt={
                            index === 0 ? "Avatar default" : `Avatar ${index}`
                          }
                          width={64}
                          height={64}
                          className="h-full w-full rounded-md object-contain"
                        />
                      </button>
                    );
                  })}
                </div>

                {stepError && (
                  <p className="text-center text-xs text-error-default">
                    {stepError}
                  </p>
                )}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={
                isSubmitting || (currentStep === 3 && isCheckingUsername)
              }
              className="mt-1 h-[42px] border-2 text-sm font-medium text-white shadow-[0_4px_0_0_var(--color-primary-hover)] hover:scale-[0.99] active:scale-[0.99]"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </span>
              ) : (
                "Lanjutkan"
              )}
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}
