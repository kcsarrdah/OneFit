import { useSyncExternalStore } from 'react';

/**
 * @file railVisibility.ts
 * @description Whether the section rail is open
 * or tucked to a sliver. Screens call `tuckRail` when the user starts
 * scrolling; the rail opens again on a tap. Open, it tucks itself after
 * `AUTO_TUCK_MS`, so it never sits on content for long.
 */

export const AUTO_TUCK_MS = 3000;

let open = true;
let timer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function set(next: boolean) {
  if (timer) clearTimeout(timer);
  timer = next ? setTimeout(() => set(false), AUTO_TUCK_MS) : null;
  if (next === open) return;
  open = next;
  listeners.forEach((l) => l());
}

export const openRail = () => set(true);
export const tuckRail = () => set(false);

export function useRailOpen() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => open,
  );
}
