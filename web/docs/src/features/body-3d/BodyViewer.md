# `src/features/body-3d/BodyViewer.tsx`

## Purpose

The 3D stage: canvas, camera controls and framing, lighting, post-processing,
the leader line to the info panel, the loading overlay, and idle camera sway.
It is the root of the lazily loaded 3D chunk.

## Public API

`export default function BodyViewer(props: BodyViewerProps)` (default export
for `React.lazy`).

| Prop | Type | Meaning |
|---|---|---|
| `muscles` | `MuscleSummary[]` | Used to find a muscle's `views` when re-aiming |
| `selectedId`, `hoveredId` | `string \| null` | |
| `view` | `BodyView` | Requested side; the camera turns to it |
| `onSelect` | `(id) => void` | Muscle clicked on the model (the camera stays on the chosen side) |
| `onHover` | `(id \| null) => void` | |
| `onViewChange` | `(view) => void` | The user orbited past the side boundary |
| `leaderTargetRef` | `RefObject<HTMLElement \| null>` | Element the leader line runs to (the detail column) |
| `style`, `shape`, `showFat`, `mode`, `pose`, `onPoseEdited` | | Passed to [BodyModel](BodyModel.md) |
| `theme` | `Theme` | Background, fog, accent colours ([themes](../../theme/themes.md)) |

## How it works

**Canvas.** `frameloop` is `'never'` while the stage is off screen
([useOnScreen](../../hooks/useOnScreen.md)). DPR `[1, 1.5]`, camera fov 32 at
`(0, BODY_CENTER_Y, 3.9)`. drei's `PerformanceMonitor` switches quality to
`low` on decline: post-processing (Bloom, Vignette) is removed and DPR drops
to 1. It never switches back.

**Scene.** Background and fog (6-11 m) in `theme.sceneBg`; `CameraControls`
(distance 1.1-6, polar 0.35 to π/2 + 0.12, smooth time 0.35 s); an
`Environment` built from three `Lightformer`s (rendered once);
[CameraRig](CameraRig.md) (lights that turn with the camera); the
[BodyModel](BodyModel.md); the [Platform](Platform.md); `ContactShadows`
(baked once).

**Camera behaviour.**

- [InitialFraming](InitialFraming.md): the intro glide.
- When `view` differs from the side the camera shows, rotate the short way to
  `VIEW_AZIMUTH[view]` at a fixed polar angle (π/2 - 0.06).
- `onChange` reports a new side via `onViewChange` when orbiting crosses ±90°
  (`viewForAzimuth`); `lastView` prevents echo loops.
- Height changes: keep the look-at at `BODY_CENTER_Y × scaleY` and dolly back
  to at least `3.9 × scaleY`.
- `focus(y, azimuth?)`: keep zoom and polar angle, move the look-at height
  toward the muscle (`focusTargetY`, in unscaled units), optionally turn.
  Called on click (`handleSelect`, no turn) and on auto-anchor
  (`handleAutoAnchor`, turning to a side where the muscle is visible), except
  for the very first anchor so the intro framing is kept.
- [useIdleSway](useIdleSway.md): sways the camera after 6 idle seconds;
  starting a camera drag calls `markInteraction`.

**Leader line.** [useLeaderLine](useLeaderLine.md) writes the line every frame
into the SVG of [LeaderOverlay](LeaderOverlay.md), from the anchor
`BodyModel` reports to `leaderTargetRef`.

**Loading.** [LoadingOverlay](LoadingOverlay.md) until `BodyModel` reports its
first frame (`onReady`).

## Depends on

`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`,
three, [BodyModel](BodyModel.md), [camera](camera.md),
[CameraRig](CameraRig.md), [InitialFraming](InitialFraming.md),
[LeaderOverlay](LeaderOverlay.md), [LoadingOverlay](LoadingOverlay.md),
[Platform](Platform.md), [useIdleSway](useIdleSway.md),
[useLeaderLine](useLeaderLine.md), [useOnScreen](../../hooks/useOnScreen.md),
[picking](picking.md) (type), [profile](profile.md) (type),
[themes](../../theme/themes.md) (type).

## Used by

[App](../../App.md) via `lazy(() => import('./features/body-3d/BodyViewer'))`.

## Tests

none in Vitest (jsdom has no WebGL). The pure parts are covered by
[camera.test](camera.test.md) and [leader.test](leader.test.md); the e2e web
suite loads the 3D viewer at desktop and phone sizes.

## Gotchas / TODO

- Quality never steps back up after `PerformanceMonitor` declines.
