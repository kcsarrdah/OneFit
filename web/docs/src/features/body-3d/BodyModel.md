# `src/features/body-3d/BodyModel.tsx`

## Purpose

The figure itself, inside the R3F canvas: loads the GLB, assigns materials,
adds the fat layer, animates shape, pose, colours and the intro reveal every
frame, and handles hover, click-to-select and drag-to-pose.

## Public API

`BodyModel(props)` and `type ViewerMode = 'explore' | 'pose'`.

| Prop | Type | Meaning |
|---|---|---|
| `selectedId`, `hoveredId` | `string \| null` | Drive colours, sweep, rim |
| `view` | `BodyView` | Side used to pick an auto-anchor |
| `style` | `BodyStyle` | Look; materials are rebuilt when it changes |
| `shape` | `BodyShape` | From [profile](profile.md) `bodyShape` |
| `mode` | `ViewerMode` | `pose` shows joint handles and enables dragging |
| `showFat` | `boolean` | Fades the fat layer in/out |
| `pose` | `Pose` | Target pose; a new object re-applies it |
| `onSelect` | `(id, anchor: SurfaceAnchor) => void` | Muscle clicked |
| `onHover` | `(id \| null) => void` | |
| `onAutoAnchor` | `(anchor) => void` | Selection changed without a click (roster, initial) |
| `onPoseEdited` | `() => void` | User finished dragging a limb |
| `accent`, `accentDeep` | hex | Theme colours |
| `onReady` | `() => void` | First rendered frame |
| `anchorRef` | `RefObject<SurfaceAnchor \| null>` | Current leader anchor (owned by [BodyViewer](BodyViewer.md)) |
| `controls` | `RefObject<CameraControls \| null>` | Disabled while dragging a limb |

Module side effect: `useGLTF.preload(MODEL_URL, false, true)` (no Draco, with
meshopt decoder) starts the download as soon as the 3D chunk loads.

## How it works

The figure is split across small modules; this component wires them together.

**Setup.** `collectFigure` ([figure](figure.md)) sorts the loaded scene into
muscles, bones, context, head, fat and joints once per scene.

**Effects.**

- Materials: per look, from [bodyMaterials](bodyMaterials.md); disposed on change.
- Fat layer: [useFatLayer](useFatLayer.md) (two-pass materials and depth twins).
- `PosedPicker` over all pickable meshes ([picking](picking.md)).
- Joint handles: [useJointHandles](useJointHandles.md), visible only in pose mode.
- On selection change: start the light sweep over the muscle's posed bounding
  box (`boxOf`); and, unless the current anchor already belongs to that
  muscle, find an auto-anchor (`findAnchor`) and report it.

**Every frame (`useFrame`).** `k = easeFactor(dt, 10)`
([figureMotion](figureMotion.md)) eases most values.

1. Intro reveal: `uReveal = revealHeight(t, scaleY)` over `REVEAL_SECONDS`,
   written every frame so the figure can never be left hidden.
2. Shape: the group's scale eases to `scaleXZ`/`scaleY`; `uInflate` to
   `shape.inflate`; `uDesat` to `shape.desaturate` (only for looks with
   `desaturates`).
3. Fat: `uFatScale` and `uVisc` ease to `fatLayerTargets(...)` (volume spread
   over the baked weighted area, corrected for scale; 30% of visceral volume as
   belly bulge). `uFatOpacity` eases to `showFat`; the envelopes and their
   twins are hidden below 0.01.
4. Pose (not while dragging): each joint slerps toward its target
   (`easeFactor(dt, 7)`); the spine target is multiplied by the age stoop
   (`shape.spineBend` about X).
5. Foot planting: moves the `root` joint so the lower ankle stays at its rest
   height (immediately while dragging, eased otherwise).
6. Picking refresh: once nothing has moved for 0.12 s, `picker.update()`.
7. Colours: each muscle lerps to selected / hovered / dim (another muscle is
   selected) / base colour; the selected one pulses its emissive; hover adds a
   rim; the sweep band (`sweepAt`) runs bottom to top over `SWEEP_SECONDS`.
8. Handles follow the mode; `onReady` is called once.

**Pointer handling** (on the `<primitive>`):

- Move: in explore mode, hover the muscle under the pointer (cursor `pointer`);
  in pose mode, show `grab` over draggable parts (`draggableJointAt`) and
  clear hover.
- Click (explore): select if the pointer moved ≤ 5 px since pointer-down
  (`CLICK_SLOP`), creating a `SurfaceAnchor` from the hit.
- Pointer-down (pose): `startJointDrag` ([jointDrag](jointDrag.md)), which
  calls `onPoseEdited` on release.

## Depends on

`@react-three/drei` (`useGLTF`), `@react-three/fiber`, three,
[bodyMaterials](bodyMaterials.md), [figure](figure.md),
[figureMotion](figureMotion.md), [jointDrag](jointDrag.md),
[modelNodes](modelNodes.md), [picking](picking.md), [pose](pose.md),
[profile](profile.md) (type), [useFatLayer](useFatLayer.md),
[useJointHandles](useJointHandles.md).

## Used by

[BodyViewer](BodyViewer.md).

## Tests

none directly (needs WebGL). Its maths and inputs are covered by
[figureMotion.test](figureMotion.test.md), [modelNodes.test](modelNodes.test.md),
[pose.test](pose.test.md), [profile.test](profile.test.md); the e2e web suite
checks the viewer loads without page errors.

## Gotchas / TODO

- The materials effect depends on `accent`, so a theme change rebuilds every
  muscle material: colours restart from the base palette and fade back, and the
  selected muscle briefly loses its highlight.
- `joints.get('ankle-l')!` and `ankle-r` are non-null asserted in the frame
  loop.
- `document.body.style.cursor` is written directly from pointer handlers.
- See [figure](figure.md) and [jointDrag](jointDrag.md) for their own gotchas.
