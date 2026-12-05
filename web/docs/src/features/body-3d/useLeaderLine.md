# `src/features/body-3d/useLeaderLine.ts`

## Purpose

Draws the leader line from the selected muscle to the info panel every frame
without re-rendering React. Split out of [BodyViewer](BodyViewer.md).

## Public API

| Export | Meaning |
|---|---|
| `interface LeaderElements` | `{ line, dot, end }`: the SVG polyline and circles of [LeaderOverlay](LeaderOverlay.md) |
| `useLeaderLine(anchor, selectedId, leader, target)` | Hook; must run inside the R3F canvas. `anchor`: ref to the current `SurfaceAnchor`; `leader`: ref to the elements; `target`: ref to the panel element |

## How it works

Each frame (written to the SVG directly; `.oxlintrc.json` allows these
mutations in this folder):

1. Read the anchor's world point ([picking](picking.md) `SurfaceAnchor.read`),
   only when it belongs to the selected muscle.
2. Every 3rd frame, raycast from the camera to the anchor; if another
   `SkinnedMesh` is hit more than 3 cm before it, the anchor is hidden (behind
   the body or a posed arm).
3. Project it and convert to page pixels with [leader](leader.md)
   `ndcToClient` (null off the canvas or behind the camera), then compute
   `leaderPoints` to the target's bounding rect.
4. Fade the group's opacity toward visible/hidden; draw the polyline on with a
   dash offset (`pathLength=1`, 0.45 s ease-out cubic); move the anchor dot and
   show the end dot once the line is drawn. A new selection restarts the draw.

## Depends on

`@react-three/fiber`, three, [leader](leader.md), [picking](picking.md) (type).

## Used by

[BodyViewer](BodyViewer.md); `LeaderElements` also by [LeaderOverlay](LeaderOverlay.md).

## Tests

none directly (needs WebGL). The geometry is covered by
[leader.test](leader.test.md).

## Gotchas / TODO

- The scratch vectors and occlusion raycaster are module-level, so two viewers
  on one page would share them.
- The occlusion raycaster sets `firstHitOnly` (a three-mesh-bvh extension);
  meshes without a BVH (the platform, handles) ignore it.
- The target rect is read with `getBoundingClientRect()` every frame.
- On phone layouts the panel sits below the stage, so `leaderPoints` finds no
  room and no line is drawn.
