export function progressPercent(finished: number, total: number): number {
  if (!Number.isFinite(finished) || !Number.isFinite(total) || total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((finished / total) * 100)));
}
