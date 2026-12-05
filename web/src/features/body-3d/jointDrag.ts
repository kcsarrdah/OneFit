import type { CameraControls } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { Plane, Quaternion, Raycaster, Vector2, Vector3, type Camera, type SkinnedMesh } from 'three';
import { dominantJoint, type Figure } from './figure';
import { clampJointQuaternion, dragJointFor, type poseQuaternions } from './pose';

/** BodyModel's pose bookkeeping, shared with the per-frame loop. */
export interface PoseState {
  dirty: boolean;
  settledFor: number;
  dragging: boolean;
  groundY: number;
}

export interface JointDragContext {
  figure: Figure;
  camera: Camera;
  canvas: HTMLCanvasElement;
  controls: React.RefObject<CameraControls | null>;
  poseState: PoseState;
  /** Target joint rotations; the drag writes the dragged joint's. */
  targets: React.RefObject<ReturnType<typeof poseQuaternions>>;
  /** The age stoop BodyModel multiplies onto the spine target. */
  spineBend: Quaternion;
  onEnd: () => void;
}

/** The joint a pointer on this face of the mesh would drag, if any. */
export function draggableJointAt(mesh: SkinnedMesh, vertex: number) {
  return dragJointFor(dominantJoint(mesh, vertex));
}

/**
 * Starts dragging the limb under the pointer (pose mode). The bone swings
 * around its joint on a camera-facing plane, clamped to the joint's limits,
 * until the pointer is released. Returns without doing anything when the
 * pointer is not on a draggable limb.
 */
export function startJointDrag(e: ThreeEvent<PointerEvent>, ctx: JointDragContext) {
  const { figure, camera, canvas, controls, poseState: ps, targets, spineBend, onEnd } = ctx;
  const mesh = e.object as SkinnedMesh;
  const face = e.face;
  if (!face || !mesh.skeleton) return;
  const joint = draggableJointAt(mesh, face.a);
  const bone = joint && figure.joints.get(joint);
  if (!joint || !bone) return;

  e.stopPropagation();
  ps.dragging = true;
  if (controls.current) controls.current.enabled = false;
  document.body.style.cursor = 'grabbing';

  const pivot = bone.getWorldPosition(new Vector3());
  const plane = new Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new Vector3()).negate(), pivot);
  const prev = plane.projectPoint(e.point, new Vector3());
  const raycaster = new Raycaster();
  const ndc = new Vector2();
  const now = new Vector3();
  const qBone = new Quaternion();
  const qParent = new Quaternion();
  const delta = new Quaternion();

  const move = (ev: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    if (!raycaster.ray.intersectPlane(plane, now)) return;
    bone.getWorldPosition(pivot);
    const from = prev.clone().sub(pivot);
    const to = now.clone().sub(pivot);
    if (from.length() < 0.025 || to.length() < 0.025) return;
    // Rotate the bone (in world space) by the swing of the pointer around
    // the joint, then express that in the parent's frame and clamp.
    delta.setFromUnitVectors(from.normalize(), to.normalize());
    bone.getWorldQuaternion(qBone);
    bone.parent!.getWorldQuaternion(qParent);
    const local = qParent.invert().multiply(delta.multiply(qBone));
    bone.quaternion.copy(clampJointQuaternion(joint, local));
    targets.current[joint].copy(bone.quaternion);
    if (joint === 'spine') targets.current.spine.multiply(spineBend.clone().invert());
    prev.copy(now);
  };
  const up = () => {
    ps.dragging = false;
    ps.dirty = true;
    if (controls.current) controls.current.enabled = true;
    document.body.style.cursor = '';
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    onEnd();
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}
