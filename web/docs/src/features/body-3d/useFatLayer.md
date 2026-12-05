# `src/features/body-3d/useFatLayer.ts`

## Purpose

Dresses the fat envelopes in their two-pass materials. Split out of
[BodyModel](BodyModel.md).

## Public API

`useFatLayer(figure: Figure, shared: SharedUniforms)` returns
`{ uniforms, twins }`: the fat uniforms from `createFatUniforms`
([bodyMaterials](bodyMaterials.md)), which BodyModel eases every frame, and a
ref to the depth-only twin meshes, whose visibility BodyModel keeps in step
with the envelopes.

## How it works

In an effect (so StrictMode cannot leave duplicates): each fat mesh gets the
translucent `color` material (render order 21), and a `SkinnedMesh` twin
sharing its geometry and skeleton gets the `depth` material (render order 20),
is never culled, ignores raycasts and is added next to it. Drawing depth first
means the colour pass only shows the nearest fat surface where parts overlap.
Cleanup removes the twins and disposes both materials.

## Depends on

three, [bodyMaterials](bodyMaterials.md), [figure](figure.md) (type).

## Used by

[BodyModel](BodyModel.md).

## Tests

none (needs WebGL).

## Gotchas / TODO

none.
