import { Bone, Raycaster, SkinnedMesh, Vector3, type Box3, type Object3D } from 'three';
import type { BodyView } from '../../api/anatomy';
import { VIEW_AZIMUTH } from './camera';
import { parseNodeName } from './modelNodes';
import { SurfaceAnchor, type PosedPicker } from './picking';
import type { FatAreas } from './figureMotion';
import type { JointName } from './pose';

/** The loaded body.glb, sorted by role (see modelNodes.ts). */
export interface Figure {
  meshes: SkinnedMesh[];
  muscles: Map<string, SkinnedMesh[]>;
  bones: SkinnedMesh[];
  context: SkinnedMesh[];
  head: SkinnedMesh[];
  /** Fat layer envelopes (not pickable). */
  fat: SkinnedMesh[];
  /** Totals of the fat envelopes' baked areas (see modelNodes.ts). */
  fatAreas: FatAreas;
  joints: Map<JointName | 'root', Bone>;
  /** Rest-pose ankle height, for keeping the feet planted. */
  restAnkleY: number;
}

/**
 * Walks the GLB scene once: tags every skinned mesh with its parsed node,
 * turns off culling (bounds are from the rest pose), makes the fat layer
 * click-through and collects the joints.
 */
export function collectFigure(scene: Object3D): Figure {
  const meshes: SkinnedMesh[] = [];
  const muscles = new Map<string, SkinnedMesh[]>();
  const bones: SkinnedMesh[] = [];
  const context: SkinnedMesh[] = [];
  const head: SkinnedMesh[] = [];
  const fat: SkinnedMesh[] = [];
  const fatAreas = { weightedArea: 0, visceralArea: 0, weightMax: 1 };
  const joints = new Map<JointName | 'root', Bone>();
  scene.traverse((o: Object3D) => {
    if (o instanceof Bone && o.name.startsWith('joint-')) joints.set(o.name.slice(6) as JointName, o);
    if (!(o instanceof SkinnedMesh)) return;
    // Bounds are from the rest pose; posed limbs must never be culled.
    o.frustumCulled = false;
    const node = parseNodeName(o.name);
    o.userData.node = node;
    if (node.kind === 'fat') {
      // Clicks and the leader line go straight through to the muscles.
      o.raycast = () => {};
      fat.push(o);
      fatAreas.weightedArea += o.userData.weightedArea ?? 0;
      fatAreas.visceralArea += o.userData.visceralArea ?? 0;
      fatAreas.weightMax = o.userData.weightMax ?? 1;
      return;
    }
    meshes.push(o);
    if (node.kind === 'bones') bones.push(o);
    else if (node.kind === 'context') context.push(o);
    else if (node.kind === 'head') head.push(o);
    else if (node.kind === 'muscle') muscles.set(node.muscleId, [...(muscles.get(node.muscleId) ?? []), o]);
  });
  scene.updateMatrixWorld(true);
  const ankle = joints.get('ankle-l')!.getWorldPosition(new Vector3());
  return { meshes, muscles, bones, context, head, fat, fatAreas, joints, restAnkleY: ankle.y };
}

/** The skeleton joint (without "joint-") with the most influence on a vertex. */
export function dominantJoint(mesh: SkinnedMesh, vertex: number): string {
  const idx = mesh.geometry.attributes.skinIndex;
  const wt = mesh.geometry.attributes.skinWeight;
  let best = 0;
  let joint = 0;
  for (let c = 0; c < 4; c++) {
    const w = wt.getComponent(vertex, c);
    if (w > best) {
      best = w;
      joint = idx.getComponent(vertex, c);
    }
  }
  return mesh.skeleton.bones[joint]?.name.replace(/^joint-/, '') ?? 'root';
}

/** World-space bounds of the posed meshes, or null if none is ready. */
export function boxOf(meshes: SkinnedMesh[], picker: PosedPicker): Box3 | null {
  let box: Box3 | null = null;
  for (const m of meshes) {
    const b = picker.worldBox(m);
    if (b) box = box ? box.union(b) : b;
  }
  return box;
}

const raycaster = new Raycaster();

/**
 * Finds a visible surface point on a muscle for the leader line: cast a ray
 * from the viewing direction at the side of the muscle nearest the info panel.
 */
export function findAnchor(
  muscleId: string,
  meshes: SkinnedMesh[],
  view: BodyView,
  picker: PosedPicker,
): SurfaceAnchor | null {
  if (!meshes.length) return null;
  const az = VIEW_AZIMUTH[view];
  const toward = new Vector3(Math.sin(az), 0, Math.cos(az));
  // The panel is on the right of the screen: the body's left side from the
  // front, its right side from the back.
  const prefer = view === 'front' ? 'l' : 'r';
  const rank = (m: SkinnedMesh) => (m.userData.node.side === prefer ? 0 : 1);
  const ordered = [...meshes].sort((a, b) => rank(a) - rank(b));
  for (const mesh of ordered) {
    const box = picker.worldBox(mesh);
    if (!box) continue;
    const center = box.getCenter(new Vector3());
    raycaster.set(center.clone().addScaledVector(toward, 2), toward.clone().negate());
    const hit = raycaster.intersectObject(mesh, false)[0];
    if (hit) return SurfaceAnchor.fromHit(muscleId, hit);
  }
  return null;
}
