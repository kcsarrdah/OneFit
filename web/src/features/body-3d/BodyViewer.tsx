import { CameraControls, ContactShadows, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { Suspense, useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { Vector3 } from 'three';
import type { BodyView, MuscleSummary } from '../../api/anatomy';
import { useOnScreen } from '../../hooks/useOnScreen';
import type { Theme } from '../../theme/themes';
import type { BodyStyle } from './bodyMaterials';
import { BodyModel, type ViewerMode } from './BodyModel';
import { BODY_CENTER_Y, DISTANCE, VIEW_AZIMUTH, focusTargetY, shortestAzimuth, viewForAzimuth } from './camera';
import { CameraRig } from './CameraRig';
import { InitialFraming } from './InitialFraming';
import { LeaderOverlay } from './LeaderOverlay';
import { LoadingOverlay } from './LoadingOverlay';
import type { SurfaceAnchor } from './picking';
import { Platform } from './Platform';
import type { Pose } from './pose';
import type { BodyShape } from './profile';
import { markInteraction, useIdleSway } from './useIdleSway';
import { useLeaderLine, type LeaderElements } from './useLeaderLine';

export interface BodyViewerProps {
  muscles: MuscleSummary[];
  selectedId: string | null;
  hoveredId: string | null;
  view: BodyView;
  /** A muscle was clicked on the model. The camera stays on the side the user chose. */
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onViewChange: (view: BodyView) => void;
  /** The element the leader line runs to (the info panel). */
  leaderTargetRef: RefObject<HTMLElement | null>;
  style: BodyStyle;
  shape: BodyShape;
  /** Show the fat layer over the muscles. */
  showFat: boolean;
  mode: ViewerMode;
  pose: Pose;
  onPoseEdited: () => void;
  theme: Theme;
}

const POLAR = Math.PI / 2 - 0.06;

export default function BodyViewer(props: BodyViewerProps) {
  const leader = useRef<LeaderElements>({ line: null, dot: null, end: null });
  const container = useRef<HTMLDivElement>(null);
  // Pause rendering while the stage is scrolled out of view.
  const visible = useOnScreen(container);
  // Step quality down on slow devices: drop post-processing, then resolution.
  const [quality, setQuality] = useState<'high' | 'low'>('high');
  const [ready, setReady] = useState(false);

  return (
    <div ref={container} className="relative h-full w-full">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={quality === 'high' ? [1, 1.5] : 1}
        camera={{ position: [0, BODY_CENTER_Y, DISTANCE.overview], fov: 32, near: 0.05, far: 30 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        aria-label="3D body model. Drag to rotate, scroll to zoom, click a muscle to select it."
      >
        <PerformanceMonitor onDecline={() => setQuality('low')} flipflops={2} />
        <Suspense fallback={null}>
          <Scene {...props} leader={leader} onReady={() => setReady(true)} />
          {quality === 'high' && (
            <EffectComposer multisampling={2}>
              <Bloom mipmapBlur luminanceThreshold={0.75} luminanceSmoothing={0.2} intensity={0.9} />
              <Vignette offset={0.25} darkness={0.55} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
      <LoadingOverlay ready={ready} />
      <LeaderOverlay leader={leader} />
    </div>
  );
}

function Scene({
  muscles,
  selectedId,
  hoveredId,
  view,
  onSelect,
  onHover,
  onViewChange,
  leaderTargetRef,
  leader,
  style,
  shape,
  showFat,
  mode,
  pose,
  onPoseEdited,
  onReady,
  theme,
}: BodyViewerProps & { leader: RefObject<LeaderElements>; onReady: () => void }) {
  const controls = useRef<CameraControls>(null);
  const anchor = useRef<SurfaceAnchor | null>(null);
  const lastView = useRef<BodyView>(view);

  // Re-aim at the selected muscle: turn to its side if asked and shift the
  // look-at height toward it, keeping the user's zoom level.
  const scaleY = shape.scaleY;
  const focus = useCallback(
    (y: number, azimuth?: number) => {
      const c = controls.current;
      if (!c) return;
      const az = shortestAzimuth(c.azimuthAngle, azimuth ?? c.azimuthAngle);
      const ty = focusTargetY(y / scaleY) * scaleY;
      const pos = new Vector3().setFromSphericalCoords(c.distance, c.polarAngle, az).add(new Vector3(0, ty, 0));
      void c.setLookAt(pos.x, pos.y, pos.z, 0, ty, 0, true);
    },
    [scaleY],
  );

  // Turn the figure when the requested side differs from what the camera shows.
  useEffect(() => {
    const c = controls.current;
    if (!c || viewForAzimuth(c.azimuthAngle) === view) return;
    lastView.current = view;
    void c.rotateTo(shortestAzimuth(c.azimuthAngle, VIEW_AZIMUTH[view]), POLAR, true);
  }, [view]);

  // Keep the figure framed as its height changes.
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const target = c.getTarget(new Vector3());
    void c.setTarget(target.x, BODY_CENTER_Y * shape.scaleY, target.z, true);
    // Back off for taller figures so head and feet stay in frame.
    const needed = DISTANCE.overview * Math.max(1, shape.scaleY);
    if (c.distance < needed) void c.dollyTo(needed, true);
  }, [shape.scaleY]);

  const anchorY = (a: SurfaceAnchor) => {
    const p = new Vector3();
    a.read(p, new Vector3());
    return p.y;
  };

  const handleSelect = useCallback(
    (id: string, a: SurfaceAnchor) => {
      anchor.current = a;
      onSelect(id);
      focus(anchorY(a));
    },
    [onSelect, focus],
  );

  const handleAutoAnchor = useCallback(
    (a: SurfaceAnchor) => {
      // The default selection on load keeps the intro framing.
      const initial = anchor.current === null;
      anchor.current = a;
      if (initial) return;
      const m = muscles.find((x) => x.id === a.muscleId);
      focus(anchorY(a), m && !m.views.includes(view) ? VIEW_AZIMUTH[m.views[0]] : VIEW_AZIMUTH[view]);
    },
    [focus, muscles, view],
  );

  useLeaderLine(anchor, selectedId, leader, leaderTargetRef);
  useIdleSway(controls, selectedId);

  return (
    <>
      <color attach="background" args={[theme.sceneBg]} />
      <fog attach="fog" args={[theme.sceneBg, 6, 11]} />

      <CameraControls
        ref={controls}
        makeDefault
        minDistance={DISTANCE.min}
        maxDistance={DISTANCE.max}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 + 0.12}
        smoothTime={0.35}
        draggingSmoothTime={0.12}
        onChange={() => {
          const c = controls.current;
          if (!c) return;
          const v = viewForAzimuth(c.azimuthAngle);
          if (v !== lastView.current) {
            lastView.current = v;
            onViewChange(v);
          }
        }}
        onStart={() => {
          document.body.style.cursor = 'grabbing';
          markInteraction();
        }}
        onEnd={() => {
          document.body.style.cursor = '';
        }}
      />
      <InitialFraming controls={controls} />

      <CameraRig />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2} position={[0, 4, 3]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#56c7ff" position={[-4, 1.5, -2]} scale={[2, 5, 1]} />
        <Lightformer form="rect" intensity={1} color="#ffd2b8" position={[4, 1, 1]} scale={[2, 4, 1]} />
      </Environment>

      <BodyModel
        selectedId={selectedId}
        hoveredId={hoveredId}
        view={view}
        style={style}
        shape={shape}
        showFat={showFat}
        mode={mode}
        pose={pose}
        onSelect={handleSelect}
        onHover={onHover}
        onAutoAnchor={handleAutoAnchor}
        onPoseEdited={onPoseEdited}
        onReady={onReady}
        accent={theme.accent}
        accentDeep={theme.accentDeep}
        anchorRef={anchor}
        controls={controls}
      />
      <Platform accent={theme.accent} />
      <ContactShadows
        position={[0, 0.004, 0]}
        scale={1.4}
        blur={2.4}
        far={1.2}
        opacity={0.7}
        resolution={512}
        frames={1}
      />
    </>
  );
}
