# `src/features/body-3d/InitialFraming.tsx`

## Purpose

The intro camera move. Split out of [BodyViewer](BodyViewer.md).

## Public API

`InitialFraming({ controls })`: `controls` is the ref to drei `CameraControls`.
Renders nothing.

## How it works

On mount, jumps the camera to a far, high position (0.9 m right, 0.6 m up,
1.4 m further than the overview distance) and then glides to the default
framing at `DISTANCE.overview` looking at `BODY_CENTER_Y` ([camera](camera.md)).

## Depends on

[camera](camera.md), drei `CameraControls` (type).

## Used by

[BodyViewer](BodyViewer.md).

## Tests

none.

## Gotchas / TODO

none.
