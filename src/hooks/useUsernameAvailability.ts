import { useEffect, useState } from "react";
import { USERNAME_TAKEN_MESSAGE } from "@/lib/onboarding/constants";
import { checkUsernameAvailability } from "@/lib/onboarding/username";
import { validateUsernameFormat } from "@/lib/onboarding/validation";

export type UsernameStatus = "idle" | "invalid" | "checking" | "available" | "taken" | "unknown";

type RemoteResult = { username: string; result: "available" | "taken" | "unknown" };

export function useUsernameAvailability(params: {
  username: string;
  enabled: boolean; // hanya cek saat di step username
  ownUsername: string; // username yang sudah milik user, tidak perlu dicek
}) {
  const { username, enabled, ownUsername } = params;
  const [remote, setRemote] = useState<RemoteResult | null>(null);

  const format = validateUsernameFormat(username);
  const needsRemoteCheck = enabled && !!username && format.valid && username !== ownUsername;

  useEffect(() => {
    if (!needsRemoteCheck) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const available = await checkUsernameAvailability(username);
        if (!cancelled) setRemote({ username, result: available ? "available" : "taken" });
      } catch {
        // gagal cek: backend tetap memvalidasi saat submit
        if (!cancelled) setRemote({ username, result: "unknown" });
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [needsRemoteCheck, username]);

  let status: UsernameStatus;
  if (!username) status = "idle";
  else if (!format.valid) status = "invalid";
  else if (username === ownUsername) status = "available";
  else status = remote?.username === username ? remote.result : "checking";

  const errorMessage =
    status === "invalid" ? (format.reason ?? "Username tidak valid.") : status === "taken" ? USERNAME_TAKEN_MESSAGE : null;

  return { status, errorMessage, isChecking: status === "checking" };
}