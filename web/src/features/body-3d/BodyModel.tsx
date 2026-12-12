import { useGLTF, type CameraControls } from '@react-three/drei';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, Group, Quaternion, Vector3, type SkinnedMesh } from 'three';
import type { BodyView } from '../../api/anatomy';
import {
  createBoneMaterial,
  createContextMaterial,
  createHeadMaterial,
  createMuscleMaterial,
  createSharedUniforms,
  paletteFor,
  type BodyStyle,
  type FigureMaterial,
} from './bodyMaterials';
import { boxOf, collectFigure, findAnchor } from './figure';
import { REVEAL_SECONDS, SWEEP_SECONDS, easeFactor, fatLayerTargets, revealHeight, sweepAt } from './figureMotion';
import { draggableJointAt, startJointDrag, type PoseState } from './jointDrag';
import { MODEL_URL } from './modelNodes';
import { PosedPicker, SurfaceAnchor } from './picking';
import { POSABLE_JOINTS, poseQuaternions, type Pose } from './pose';
import type { BodyShape } from './profile';
import { useFatLayer } from './useFatLayer';
import { useJointHandles } from './useJointHandles';

export type ViewerMode = 'explore' | 'pose';

interface BodyModelProps {
  selectedId: string | null;
  hoveredId: string | null;
  view: BodyView;
  style: BodyStyle;
  shape: BodyShape;
  mode: ViewerMode;
  /** Draw the subcutaneous fat layer over the muscles. */
  showFat: boolean;
  /** Target pose; a new object (even with equal content) re-applies it. */
  pose: Pose;
  onSelect: (id: string, anchor: SurfaceAnchor) => void;
  onHover: (id: string | null) => void;
  /** Called when the selection changes without a click, e.g. from the roster. */
  onAutoAnchor: (anchor: SurfaceAnchor) => void;
  /** The user dragged a limb, so the figure no longer matches a preset. */
  onPoseEdited: () => void;
  /** Theme accent colours (hex) for selection, glow and handles. */
  accent: string;
  accentDeep: string;
  /** First frame with the figure drawn (shaders compiled, picking ready). */
  onReady: () => void;
  anchorRef: React.RefObject<SurfaceAnchor | null>;
  controls: React.RefObject<CameraControls | null>;
}

/** Pixels the pointer may travel between down and up and still count as a click. */
const CLICK_SLOP = 5;
const BLACK = new Color('#000000');

export function BodyModel(props: BodyModelProps) {
  const {
    selectedId,
    hoveredId,
    view,
    style,
    shape,
    showFat,
    mode,
    pose,
    onSelect,
    onHover,
    onAutoAnchor,
    onPoseEdited,
    onReady,
    anchorRef,
    controls,
    accent,
    accentDeep,
  } = props;
  const readyRef = useRef(false);
  const { scene } = useGLTF(MODEL_URL, false, true);
  const { camera, gl } = useThree();
  const shared = useMemo(() => createSharedUniforms(), []);
  const group = useRef<Group>(null);

  const figure = useMemo(() => collectFigure(scene), [scene]);

  // Materials for the chosen look.
  useEffect(() => {
    const created: FigureMaterial[] = [];
    const make = <T extends FigureMaterial>(m: T) => (created.push(m), m);
    for (const m of figure.bones) m.material = make(createBoneMaterial(style, shared, accent));
    for (const m of figure.context) m.material = make(createContextMaterial(style, shared));
    for (const m of figure.head) m.material = make(createHeadMaterial(style, shared, accent));
    for (const list of figure.muscles.values())
      for (const m of list) m.material = make(createMuscleMaterial(style, shared));
    return () => created.forEach((m) => m.dispose());
  }, [figure, style, shared, accent]);

  const fat = useFatLayer(figure, shared);

  const palette = useMemo(() => paletteFor(style, accent, accentDeep), [style, accent, accentDeep]);
  useEffect(() => {
    shared.uEdgeColor.value.set(accent);
  }, [shared, accent]);

  // Created in an effect (it patches mesh.raycast), not during render.
  const pickerRef = useRef<PosedPicker | null>(null);
  useEffect(() => {
    const picker = new PosedPicker(figure.meshes);
    pickerRef.current = picker;
    return () => {
      picker.dispose();
      pickerRef.current = null;
    };
  }, [figure]);

  // ---- Pose ---------------------------------------------------------------
  const targets = useRef(poseQuaternions({}));
  const poseState = useRef<PoseState>({ dirty: false, settledFor: 0, dragging: false, groundY: 0 });

  useEffect(() => {
    targets.current = poseQuaternions(pose);
    poseState.current.dirty = true;
  }, [pose]);

  // Joint handles, visible in pose mode.
  const handles = useJointHandles(figure, accent);

  // ---- Selection sweep & intro reveal -------------------------------------
  const anim = useRef({ reveal: 0, sweepT: 1, sweepFrom: 0, sweepTo: 0, sweepId: null as string | null });

  useEffect(() => {
    const a = anim.current;
    const picker = pickerRef.current;
    if (!selectedId || !picker) return;
    const box = boxOf(figure.muscles.get(selectedId) ?? [], picker);
    if (!box) return;
    a.sweepId = selectedId;
    a.sweepFrom = box.min.y - 0.05;
    a.sweepTo = box.max.y + 0.05;
    a.sweepT = 0;
  }, [selectedId, figure]);

  // Anchor the leader line when the selection changes without a click.
  useEffect(() => {
    const picker = pickerRef.current;
    if (!selectedId || !picker || anchorRef.current?.muscleId === selectedId) return;
    const anchor = findAnchor(selectedId, figure.muscles.get(selectedId) ?? [], view, picker);
    if (anchor) onAutoAnchor(anchor);
  }, [selectedId, view, figure, anchorRef, onAutoAnchor]);

  // ---- Per-frame animation --------------------------------------------------
  const tmpQ = useMemo(() => new Quaternion(), []);
  const spineBend = useMemo(() => new Quaternion(), []);
  const xAxis = useMemo(() => new Vector3(1, 0, 0), []);
  const v = useMemo(() => new Vector3(), []);

  useFrame(({ clock }, delta) => {
    const k = easeFactor(delta, 10);

    // Intro: reveal the figure from the pedestal up.
    const a = anim.current;
    a.reveal = Math.min(1, a.reveal + delta / REVEAL_SECONDS);
    // Written every frame so the figure can never be left hidden.
    shared.uReveal.value = revealHeight(a.reveal, shape.scaleY);
    if (a.sweepT < 1) a.sweepT = Math.min(1, a.sweepT + delta / SWEEP_SECONDS);

    // Body shape: ease scale and shader uniforms toward the profile.
    const g = group.current;
    if (g) {
      g.scale.x += (shape.scaleXZ - g.scale.x) * k;
      g.scale.z += (shape.scaleXZ - g.scale.z) * k;
      g.scale.y += (shape.scaleY - g.scale.y) * k;
    }
    shared.uInflate.value += (shape.inflate - shared.uInflate.value) * k;

    // Fat: thickness and belly bulge follow the profile's fat stores.
    {
      const { fatScale, visc } = fatLayerTargets(figure.fatAreas, shape, g?.scale.y ?? 1, g?.scale.x ?? 1);
      const f = fat.uniforms;
      f.uFatScale.value += (fatScale - f.uFatScale.value) * k;
      f.uVisc.value += (visc - f.uVisc.value) * k;
      f.uFatOpacity.value += ((showFat ? 1 : 0) - f.uFatOpacity.value) * k;
      const visible = f.uFatOpacity.value > 0.01;
      for (const m of figure.fat) m.visible = visible;
      for (const t of fat.twins.current) t.visible = visible;
    }
    shared.uDesat.value += ((palette.desaturates ? shape.desaturate : 0) - shared.uDesat.value) * k;

    // Pose: slerp joints toward their targets (age adds a forward stoop).
    const ps = poseState.current;
    let moving = false;
    if (!ps.dragging) {
      spineBend.setFromAxisAngle(xAxis, shape.spineBend);
      const pk = easeFactor(delta, 7);
      for (const name of POSABLE_JOINTS) {
        const bone = figure.joints.get(name);
        if (!bone) continue;
        const target = name === 'spine' ? tmpQ.copy(targets.current.spine).multiply(spineBend) : targets.current[name];
        if (bone.quaternion.angleTo(target) > 0.0015) {
          bone.quaternion.slerp(target, pk);
          moving = true;
        }
      }
    }
    // Keep the lowest foot on the pedestal whatever the pose.
    const root = figure.joints.get('root');
    if (root) {
      root.updateMatrixWorld(true);
      const scaleY = g?.scale.y ?? 1;
      const al = figure.joints.get('ankle-l')!.getWorldPosition(v).y;
      const ar = figure.joints.get('ankle-r')!.getWorldPosition(v).y;
      // Shift the root so the lowest ankle sits at its rest height.
      const groundY = root.position.y + figure.restAnkleY - Math.min(al, ar) / scaleY;
      ps.groundY += (groundY - ps.groundY) * (ps.dragging ? 1 : k);
      root.position.y = ps.groundY;
    }
    if (moving || ps.dragging) {
      ps.dirty = true;
      ps.settledFor = 0;
    } else if (ps.dirty) {
      ps.settledFor += delta;
      if (ps.settledFor > 0.12 && pickerRef.current) {
        pickerRef.current.update();
        ps.dirty = false;
      }
    }

    // Muscle colours, hover rim and selection sweep.
    const pulse = 0.55 + Math.sin(clock.elapsedTime * 3) * 0.25;
    for (const [id, meshes] of figure.muscles) {
      const selected = id === selectedId;
      const hovered = id === hoveredId;
      const color = selected ? palette.selected : hovered ? palette.hover : selectedId ? palette.dim : palette.muscle;
      const emissive = selected ? palette.selectedEmissive : hovered ? palette.hoverEmissive : BLACK;
      for (const mesh of meshes) {
        const m = mesh.material as FigureMaterial;
        m.color.lerp(color, k);
        m.emissive.lerp(emissive, k);
        m.emissiveIntensity = selected ? pulse : 1;
        const u = m.userData.u;
        u.uRim.value += ((hovered && !selected ? palette.hoverRim : 0) - u.uRim.value) * k;
        if (selected && a.sweepId === id && a.sweepT < 1) {
          const sweep = sweepAt(a.sweepFrom, a.sweepTo, a.sweepT);
          u.uSweep.value = sweep.height;
          u.uSweepAmount.value = sweep.amount;
        } else u.uSweepAmount.value = 0;
      }
    }

    for (const h of handles.current) h.visible = mode === 'pose';

    if (!readyRef.current) {
      readyRef.current = true;
      onReady();
    }
  });

  // ---- Pointer handling -----------------------------------------------------
  const pointerDown = useRef({ x: 0, y: 0 });
  const muscleOf = (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    const node = e.object.userData.node;
    return node?.kind === 'muscle' ? (node.muscleId as string) : null;
  };

  const startDrag = (e: ThreeEvent<PointerEvent>) =>
    startJointDrag(e, {
      figure,
      camera,
      canvas: gl.domElement,
      controls,
      poseState: poseState.current,
      targets,
      spineBend,
      onEnd: onPoseEdited,
    });

  return (
    <group ref={group}>
      <primitive
        object={scene}
        onPointerMove={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          if (poseState.current.dragging) return;
          if (mode === 'pose') {
            const mesh = e.object as SkinnedMesh;
            const draggable = e.face && mesh.skeleton && draggableJointAt(mesh, e.face.a);
            document.body.style.cursor = draggable ? 'grab' : 'default';
            onHover(null);
            return;
          }
          const id = muscleOf(e);
          onHover(id);
          document.body.style.cursor = id ? 'pointer' : 'grab';
        }}
        onPointerOut={() => {
          onHover(null);
          if (!poseState.current.dragging) document.body.style.cursor = '';
        }}
        onPointerDown={(e: ThreeEvent<PointerEvent>) => {
          pointerDown.current = { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY };
          if (mode === 'pose') startDrag(e);
        }}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          if (mode === 'pose') return;
          const moved = Math.hypot(
            e.nativeEvent.clientX - pointerDown.current.x,
            e.nativeEvent.clientY - pointerDown.current.y,
          );
          const id = muscleOf(e);
          if (!id || moved > CLICK_SLOP) return;
          const anchor = SurfaceAnchor.fromHit(id, e);
          if (anchor) onSelect(id, anchor);
        }}
      />
    </group>
  );
}

useGLTF.preload(MODEL_URL, false, true);
