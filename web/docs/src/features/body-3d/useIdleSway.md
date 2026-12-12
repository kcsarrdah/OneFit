# `src/features/body-3d/useIdleSway.ts`

## Purpose

The character-select-style camera sway after a few idle seconds. Split out of
[BodyViewer](BodyViewer.md).

## Public API

| Export | Meaning |
|---|---|
| `markInteraction()` | Resets the idle timer. BodyViewer calls it when a camera drag starts |
| `useIdleSway(controls, selectedId)` | Hook; must run inside the R3F canvas |

## How it works

`lastInteraction` is a module-level timestamp, reset on any window
`pointerdown`, `wheel` or `keydown`, on a selection change, and by
`markInteraction`. Once `IDLE_SWAY.afterMs` (6 s) have passed, each frame
rotates the camera by the change in `idleSwayOffset(t)` ([camera](camera.md)),
so it sways ±0.32 rad around where it was, ramping in over 2.5 s. Any
interaction ends the sway and the next one starts from t = 0.

## Depends on

`@react-three/fiber`, [camera](camera.md), drei `CameraControls` (type).

## Used by

[BodyViewer](BodyViewer.md).

## Tests

The sway curve is covered by [camera.test](camera.test.md); the hook itself is
not tested.

## Gotchas / TODO

- `lastInteraction` is module-level, so two viewers on one page would share it.
