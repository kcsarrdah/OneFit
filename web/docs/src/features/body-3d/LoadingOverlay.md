# `src/features/body-3d/LoadingOverlay.tsx`

## Purpose

The "Loading anatomy" progress bar over the stage. Split out of
[BodyViewer](BodyViewer.md).

## Public API

`LoadingOverlay({ ready }: { ready: boolean })`: `ready` is true once
[BodyModel](BodyModel.md) has drawn its first frame. Renders nothing when ready
and no download is active. `role="status"`.

## How it works

drei `useProgress`: the bar shows 85% of the download progress, then sits at
92% until the first frame (shader compilation and picking setup), then
disappears.

## Depends on

`@react-three/drei`.

## Used by

[BodyViewer](BodyViewer.md). The e2e suite waits for the "Loading anatomy"
text to go.

## Tests

none directly.

## Gotchas / TODO

none.
