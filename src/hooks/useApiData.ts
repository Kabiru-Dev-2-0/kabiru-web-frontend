"use client";

import { useEffect, useState } from "react";

type Loader<T> = (signal: AbortSignal) => Promise<T>;

/** Pass a stable service function or a useCallback bound to the current route. */
export function useApiData<T>(load: Loader<T> | null) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    load: Loader<T>;
    attempt: number;
    data: T | null;
    failed: boolean;
  }>();

  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    const { signal } = controller;

    load(signal).then(
      (data) => {
        if (!signal.aborted) setResult({ load, attempt, data, failed: false });
      },
      () => {
        if (!signal.aborted) setResult({ load, attempt, data: null, failed: true });
      },
    );

    return () => controller.abort();
  }, [load, attempt]);

  // Never show a previous route's data during navigation or a retry.
  const current = result?.load === load && result?.attempt === attempt ? result : undefined;
  return {
    data: current?.data ?? null,
    loading: !!load && !current,
    failed: current?.failed ?? false,
    retry: () => setAttempt((value) => value + 1),
  };
}
