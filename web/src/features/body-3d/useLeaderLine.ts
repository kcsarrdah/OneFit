import { useFrame, useThree } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import { Raycaster, Vector3 } from 'three';
import { leaderPoints, ndcToClient, toSvgPoints } from './leader';
import type { SurfaceAnchor } from './picking';

/** The SVG elements of the leader line, written to directly every frame. */
export interface LeaderElements {
  line: SVGPolylineElement | null;
  dot: SVGCircleElement | null;
  end: SVGCircleElement | null;
}

const LINE_DRAW_SECONDS = 0.45;
const projected = new Vector3();
const anchorPoint = new Vector3();
const anchorNormal = new Vector3();
const occlusion = new Raycaster();
/** Re-check whether the anchor is hidden behind the body every N frames. */
const OCCLUSION_EVERY = 3;

/**
 * Projects the anchor into screen space every frame and writes the leader
 * line straight to the SVG, so camera motion never re-renders React.
 * (.oxlintrc.json allows these per-frame mutations in this folder.)
 * Must run inside the R3F canvas.
 */
export function useLeaderLine(
  anchor: RefObject<SurfaceAnchor | null>,
  selectedId: string | null,
  leader: RefObject<LeaderElements>,
  target: RefObject<HTMLElement | null>,
) {
  const { camera, gl, scene } = useThree();
  const state = useRef({ opacity: 0, drawn: 0, id: null as string | null, frame: 0, facing: true });

  useFrame((_, delta) => {
    const { line, dot, end } = leader.current;
    if (!line || !dot || !end) return;
    const s = state.current;
    const a = anchor.current;

    if (s.id !== selectedId) {
      s.id = selectedId;
      s.drawn = 0;
    }

    let points: ReturnType<typeof leaderPoints> = null;
    if (a && selectedId && a.muscleId === selectedId && target.current) {
      a.read(anchorPoint, anchorNormal);
      // Hide the line when something is in front of the anchor (e.g. it's
      // round the back of the body, or behind a posed arm).
      if (s.frame++ % OCCLUSION_EVERY === 0) {
        const dist = camera.position.distanceTo(anchorPoint);
        occlusion.set(camera.position, anchorPoint.clone().sub(camera.position).normalize());
        occlusion.far = dist + 0.05;
        occlusion.firstHitOnly = true;
        const hit = occlusion.intersectObject(scene, true).find((h) => h.object.type === 'SkinnedMesh');
        s.facing = !hit || hit.distance > dist - 0.03 || hit.object === a.mesh;
      }
      projected.copy(anchorPoint).project(camera);
      const start = ndcToClient(projected, gl.domElement.getBoundingClientRect());
      if (start) points = leaderPoints(start, target.current.getBoundingClientRect());
    }

    const visible = points !== null && s.facing;
    s.opacity += ((visible ? 1 : 0) - s.opacity) * (1 - Math.exp(-delta * 10));
    if (visible) s.drawn = Math.min(1, s.drawn + delta / LINE_DRAW_SECONDS);

    const group = line.parentElement as SVGGElement | null;
    if (group) group.style.opacity = s.opacity.toFixed(3);
    if (!points) return;

    line.setAttribute('points', toSvgPoints(points));
    // Ease-out draw-on: dash offset runs from full length to zero.
    const eased = 1 - Math.pow(1 - s.drawn, 3);
    line.style.strokeDashoffset = (1 - eased).toFixed(3);
    dot.setAttribute('cx', points[0].x.toFixed(1));
    dot.setAttribute('cy', points[0].y.toFixed(1));
    const last = points[points.length - 1];
    end.setAttribute('cx', last.x.toFixed(1));
    end.setAttribute('cy', last.y.toFixed(1));
    end.style.opacity = eased > 0.98 ? '1' : '0';
  });
}
