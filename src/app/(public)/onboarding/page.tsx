"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InputField } from "@/components/ui/InputField";
import { Stepper } from "@/components/ui/Stepper";
import { useUsernameAvailability } from "@/hooks/useUsernameAvailability";
import { clearAuthSession, getAccessToken, saveOnboard } from "@/lib/auth";
import { AVATAR_OPTIONS } from "@/lib/common";
import { GRADE_OPTIONS, SCHOOL_NAME_MIN, USERNAME_MAX, USERNAME_MIN } from "@/lib/onboarding/constants";
import { clearOnboardingDraft, getOnboardingDraft, saveOnboardingDraft } from "@/lib/onboarding/draft";
import { computeMaxUnlockedStep, isJenjang } from "@/lib/onboarding/validation";
import { getProfile, refreshProfile } from "@/lib/user";
import { ApiClientError, Jenjang, OnboardingStep, UserProfile } from "@/types/auth";

export default function RegisterOnboardingPage() {
  const router = useRouter();

  const [isInitializing, setIsInitializing] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittedRef = useRef(false); // cegah draft tertulis lagi setelah berhasil submit

  const [userId, setUserId] = useState<string | null>(null);
  const [ownUsername, setOwnUsername] = useState(""); // username yang sudah ada di profil server

  const [currentStep, setCurrentStep] = useState<OnboardingStep>(1);
  const [schoolName, setSchoolName] = useState("");
  const [grade, setGrade] = useState<Jenjang | null>(null);
  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string>(AVATAR_OPTIONS[0]);
  const [stepError, setStepError] = useState<string | null>(null);

  const usernameCheck = useUsernameAvailability({
    username,
    enabled: currentStep === 3,
    ownUsername,
  });

  const maxUnlockedStep = useMemo(
    () => Math.max(currentStep, computeMaxUnlockedStep({ schoolName, grade, username })) as OnboardingStep,
    [currentStep, schoolName, grade, username],
  );

  // Pesan error yang ditampilkan: di step 3 error username lebih diprioritaskan
  const displayedError = currentStep === 3 ? (usernameCheck.errorMessage ?? stepError) : stepError;

  // Load awal: profil dari server/cache, lalu timpa dengan draft lokal kalau ada
  useEffect(() => {
    let active = true;

    async function init() {
      if (!getAccessToken()) {
        router.replace("/login");
        return;
      }

      const fresh = await refreshProfile(); // tidak pernah throw, null kalau gagal
      const profile: UserProfile | null = fresh ?? getProfile();
      if (!active) return;

      if (!profile) {
        clearAuthSession();
        router.replace("/login"); // spinner tetap tampil sampai pindah halaman
        return;
      }

      if (profile.onboardingCompleted) {
        clearOnboardingDraft();
        router.replace("/dashboard");
        return;
      }

      const draft = getOnboardingDraft(profile.userId);

      const loadedSchool = draft?.schoolName ?? profile.schoolName ?? "";
      const loadedGrade = draft ? draft.grade : isJenjang(profile.educationLevel) ? profile.educationLevel : null;
      const loadedUsername = draft?.username ?? profile.username ?? "";

      setUserId(profile.userId);
      setOwnUsername(profile.username ?? "");
      setSchoolName(loadedSchool);
      setGrade(loadedGrade);
      setUsername(loadedUsername);
      setAvatarUrl(draft?.avatarUrl || profile.avatarUrl || AVATAR_OPTIONS[0]);

      // Step dari draft, dibatasi kelengkapan data supaya tidak masuk step yang datanya kosong
      const unlocked = computeMaxUnlockedStep({
        schoolName: loadedSchool,
        grade: loadedGrade,
        username: loadedUsername,
      });
      setCurrentStep(Math.min(draft?.step ?? 1, unlocked) as OnboardingStep);
      setIsInitializing(false);
    }

    void init();
    return () => {
      active = false;
    };
  }, [router]);

  // Simpan draft + step ke localStorage setiap ada perubahan (tanpa API)
  useEffect(() => {
    if (isInitializing || !userId || submittedRef.current) return;
    saveOnboardingDraft({ userId, step: currentStep, schoolName, grade, username, avatarUrl });
  }, [isInitializing, userId, currentStep, schoolName, grade, username, avatarUrl]);

  const handleStepperChange = (nextZeroBasedStep: number) => {
    const nextStep = (nextZeroBasedStep + 1) as OnboardingStep;
    if (nextStep < 1 || nextStep > maxUnlockedStep) return;
    setStepError(null);
    setCurrentStep(nextStep);
  };

  const handleSubmitStep = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setStepError(null);

    if (currentStep === 1) {
      const trimmed = schoolName.trim();
      if (trimmed.length < SCHOOL_NAME_MIN) {
        setStepError(`Asal sekolah wajib diisi minimal ${SCHOOL_NAME_MIN} karakter.`);
        return;
      }
      setSchoolName(trimmed);
      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      if (!grade) {
        setStepError("Silakan pilih jenjang kelas terlebih dahulu.");
        return;
      }
      setCurrentStep(3);
      return;
    }

    if (currentStep === 3) {
      if (usernameCheck.status === "idle") {
        setStepError("Username wajib diisi.");
        return;
      }
      if (usernameCheck.status === "invalid" || usernameCheck.status === "taken" || usernameCheck.isChecking) {
        return; // pesannya sudah tampil lewat displayedError, tombol juga disabled saat checking
      }
      setCurrentStep(4);
      return;
    }

    // Step 4: satu-satunya request ke API
    if (!grade) {
      setCurrentStep(2);
      setStepError("Silakan pilih jenjang kelas terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);
    try {
      await saveOnboard({
        username,
        schoolName: schoolName.trim(),
        educationLevel: grade,
        avatarUrl: avatarUrl || AVATAR_OPTIONS[0],
      });
      submittedRef.current = true;
      clearOnboardingDraft();
      router.replace("/dashboard");
    } catch (err) {
      if (!getAccessToken()) {
        router.replace("/login"); // sesi sudah dibersihkan (mis. 403)
        return;
      }
      setStepError(err instanceof ApiClientError ? err.message : "Gagal menyelesaikan registrasi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isInitializing) {
    return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-primary-default px-4 font-sans text-white">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="mt-3 text-sm text-white/90">Memuat data pendaftaranmu...</p>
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
                <label htmlFor="onboarding-school" className="text-center text-sm font-medium text-text-heading">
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
                  state={displayedError ? "error" : "default"}
                  errorMessage={displayedError ?? undefined}
                  containerClassName="items-center"
                  inputWrapperClassName={
                    displayedError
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

                {displayedError && <p className="text-center text-xs text-error-default">{displayedError}</p>}
              </div>
            )}

            {currentStep === 3 && (
              <div className="flex flex-col items-center gap-2.5">
                <label htmlFor="onboarding-username" className="text-center text-sm font-medium text-text-heading">
                  Buat Username kamu
                </label>

                <div className="w-full">
                  <div
                    className={[
                      "flex w-full items-center rounded-lg px-3 py-2.5 transition-colors",
                      displayedError
                        ? "border-2 border-error-active bg-white"
                        : "border border-transparent bg-bg-light focus-within:border-primary-active focus-within:bg-white",
                    ].join(" ")}
                  >
                    <input
                      id="onboarding-username"
                      type="text"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        if (stepError) setStepError(null);
                      }}
                      placeholder="coupsbby"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      maxLength={USERNAME_MAX}
                      aria-invalid={Boolean(displayedError) || undefined}
                      className="w-full border-0 bg-transparent text-center text-sm text-[#111827] outline-none placeholder:text-text-paragraph-75"
                    />
                  </div>

                  {displayedError ? (
                    <p className="mt-2 text-center text-xs text-error-default">{displayedError}</p>
                  ) : (
                    <p className="mt-2 text-center text-[11px] text-text-paragraph-75">
                      {usernameCheck.isChecking
                        ? "Memeriksa ketersediaan username..."
                        : usernameCheck.status === "available"
                          ? "Username tersedia"
                          : `Gunakan ${USERNAME_MIN}-${USERNAME_MAX} karakter tanpa spasi`}
                    </p>
                  )}
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="flex flex-col items-center gap-3">
                <p className="text-center text-sm font-medium text-text-heading">Pilih Avatar Kamu</p>

                <div className="grid w-full grid-cols-6 gap-2.5">
                  {AVATAR_OPTIONS.map((src, index) => {
                    const isSelected = avatarUrl === src;
                    const label = index === 0 ? "Avatar default" : `Avatar ${index}`;
                    return (
                      <button
                        key={src}
                        type="button"
                        onClick={() => {
                          setAvatarUrl(src);
                          if (stepError) setStepError(null);
                        }}
                        aria-label={label}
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
                          alt={label}
                          width={64}
                          height={64}
                          className="h-full w-full rounded-md object-contain"
                        />
                      </button>
                    );
                  })}
                </div>

                {displayedError && <p className="text-center text-xs text-error-default">{displayedError}</p>}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={isSubmitting || (currentStep === 3 && usernameCheck.isChecking)}
              className="mt-1 h-[42px] border-2 text-sm font-medium text-white shadow-[0_4px_0_0_var(--color-primary-hover)] hover:scale-[0.99] active:scale-[0.99]"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyimpan...
                </span>
              ) : currentStep === 4 ? (
                "Selesai"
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