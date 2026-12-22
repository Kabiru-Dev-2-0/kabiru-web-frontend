"use client";

import { ServerErrorStatusPage } from "@/components/status-pages/StatusPages";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ServerErrorStatusPage audience="learner" onRetry={reset} />;
}
