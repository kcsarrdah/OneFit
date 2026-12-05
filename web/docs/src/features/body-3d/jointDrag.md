# `src/features/body-3d/jointDrag.ts`

## Purpose

Drag-to-pose: swings the limb under the pointer around its joint while the
pointer moves. Split out of [BodyModel](BodyModel.md).

## Public API

| Export | Meaning |
|---|---|
| `interface PoseState` | `{ dirty, settledFor, dragging, groundY }`: BodyModel's pose bookkeeping, shared with its frame loop |
| `interface JointDragContext` | `figure`, `camera`, `canvas`, `controls` (ref), `poseState`, `targets` (ref to the joint target quaternions), `spineBend` (the age stoop), `onEnd` |
| `draggableJointAt(mesh, vertex)` | The posable joint a pointer on that vertex would drag, or `null` (`dragJointFor(dominantJoint(...))`) |
| `startJointDrag(e, ctx)` | Starts a drag from a pointer-down event; does nothing off a draggable limb |

## How it works

On pointer-down the hit vertex's dominant skin joint ([figure](figure.md)
`dominantJoint`) maps via `dragJointFor` ([pose](pose.md)) to a joint. The
event stops propagating, `poseState.dragging` is set, camera controls are
disabled and the cursor becomes `grabbing`. On each window `pointermove` the
pointer is projected onto a camera-facing plane through the joint; the swing
from the previous point to the new one (about the joint, ignored within
2.5 cm of it) is applied to the bone in world space, converted to the parent's
frame, clamped (`clampJointQuaternion`) and stored as the joint's new target
(the spine target has the age stoop divided out, since BodyModel multiplies it
back in). `pointerup` clears dragging, marks the pose dirty, re-enables the
controls, removes the listeners and calls `onEnd`.

## Depends on

three, [figure](figure.md), [pose](pose.md), drei `CameraControls` (type).

## Used by

[BodyModel](BodyModel.md).

## Tests

none (needs a skinned mesh and pointer events). Joint limits are covered by
[pose.test](pose.test.md).

## Gotchas / TODO

- If BodyModel unmounts mid-drag, the window listeners stay until the next
  pointer-up, and the body cursor may stay `grabbing`.
- `document.body.style.cursor` is written directly.
