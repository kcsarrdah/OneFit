import type { CameraControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, type RefObject } from 'react';
import { IDLE_SWAY, idleSwayOffset } from './camera';

let lastInteraction = performance.now();

/** Resets the idle timer (any pointer, wheel, key, camera drag or selection). */
export const markInteraction = () => {
  lastInteraction = performance.now();
};

/**
 * After a few idle seconds, gently sway the camera around the current side
 * like a character-select screen. Any interaction or selection stops it.
 * Must run inside the R3F canvas.
 */
export function useIdleSway(controls: RefObject<CameraControls | null>, selectedId: string | null) {
  const sway = useRef<{ t: number; offset: number } | null>(null);

  useEffect(() => {
    markInteraction();
  }, [selectedId]);

  useEffect(() => {
    const stop = () => markInteraction();
    window.addEventListener('pointerdown', stop);
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('keydown', stop);
    return () => {
      window.removeEventListener('pointerdown', stop);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('keydown', stop);
    };
  }, []);

  useFrame((_, delta) => {
    const c = controls.current;
    if (!c) return;
    const idle = performance.now() - lastInteraction > IDLE_SWAY.afterMs;
    if (!idle) {
      sway.current = null;
      return;
    }
    const s = (sway.current ??= { t: 0, offset: 0 });
    s.t += delta;
    const next = idleSwayOffset(s.t);
    void c.rotate(next - s.offset, 0, false);
    s.offset = next;
  });
}
