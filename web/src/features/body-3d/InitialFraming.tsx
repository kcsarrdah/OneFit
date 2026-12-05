import type { CameraControls } from '@react-three/drei';
import { useEffect, type RefObject } from 'react';
import { BODY_CENTER_Y, DISTANCE } from './camera';

/** Start zoomed out and glide into the default framing once loaded. */
export function InitialFraming({ controls }: { controls: RefObject<CameraControls | null> }) {
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    void c.setLookAt(0.9, BODY_CENTER_Y + 0.6, DISTANCE.overview + 1.4, 0, BODY_CENTER_Y, 0, false);
    void c.setLookAt(0, BODY_CENTER_Y, DISTANCE.overview, 0, BODY_CENTER_Y, 0, true);
  }, [controls]);
  return null;
}
