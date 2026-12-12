import { useProgress } from '@react-three/drei';

/** Progress bar over the stage until the model is downloaded and the first frame drawn. */
export function LoadingOverlay({ ready }: { ready: boolean }) {
  const { active, progress } = useProgress();
  if (ready && !active) return null;
  // Downloading counts for most of the bar; the rest is preparing the figure.
  const pct = active ? progress * 0.85 : 92;
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3" role="status">
      <p className="font-display text-sm font-semibold tracking-[0.3em] text-ink-300 uppercase">Loading anatomy</p>
      <div className="h-1 w-48 overflow-hidden rounded-full bg-ink-800">
        <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
