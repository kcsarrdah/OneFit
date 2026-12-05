# `src/features/body-3d/useJointHandles.ts`

## Purpose

The small accent spheres on each posable joint that show in pose mode. Split
out of [BodyModel](BodyModel.md).

## Public API

`useJointHandles(figure: Figure, accent: string)` returns a ref to the handle
meshes. They start hidden; BodyModel sets `visible` each frame from the mode.

## How it works

In an effect (so StrictMode's double render cannot leave a second set), one
shared sphere geometry (1.6 cm) and an accent `MeshBasicMaterial`
(`depthTest: false`, render order 10, so handles show through the body) are
parented to each joint in `POSABLE_JOINTS` ([pose](pose.md)). They ignore
raycasts. Rebuilt when the figure or accent changes.

## Depends on

three, [figure](figure.md) (type), [pose](pose.md).

## Used by

[BodyModel](BodyModel.md).

## Tests

none (needs WebGL).

## Gotchas / TODO

none.
