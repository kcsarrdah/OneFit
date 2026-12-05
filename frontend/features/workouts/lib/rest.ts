/** Whole seconds left of a rest that started at `startedAt` (ms), never below 0. */
export function restRemaining(now: number, startedAt: number, seconds: number): number {
  return Math.max(0, seconds - Math.floor((now - startedAt) / 1000));
}

/** "2:00", "0:05". */
export function formatRestClock(remaining: number): string {
  return `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
}
