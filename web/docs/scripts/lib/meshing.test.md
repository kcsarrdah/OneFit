# `scripts/lib/meshing.test.mjs`

## Purpose

Unit tests for [meshing.mjs](meshing.md).

## Public API

- `signedVolume`: 1/6 for a unit right tetrahedron, negated when the winding flips.
- `vertexNormals`: unit length, pointing away from the solid.
- `dilate`: a voxel grows to 27, or 8 in a corner.
- `distanceTransform`: exact distances along an edge and across the diagonal.
- `surfaceNets`: a sphere's signed distance meshes to a closed, outward-facing
  surface within 5% of the sphere's volume.
- `largestComponent`: keeps the sphere and drops a separate tetrahedron.
- `taubin`: 12 iterations keep the sphere's volume within 5%.

Not covered: `blur` on its own, and the full `envelope` pipeline in
[fatLayer.mjs](fatLayer.md) (needs real anatomy).

## How it works

Small synthetic grids and meshes; the sphere is built on a 1 cm grid.

## Depends on

Vitest.

## Used by

`npm test` (the default include picks up `scripts/lib/*.test.mjs`).

## Tests

n/a.

## Gotchas / TODO

none.
