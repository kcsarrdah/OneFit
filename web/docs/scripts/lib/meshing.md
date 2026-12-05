# `scripts/lib/meshing.mjs`

## Purpose

Generic voxel-grid and triangle-mesh routines for the model build, split out
of [fatLayer.mjs](fatLayer.md) so the fat layer reads as fat logic and the
geometry can be tested on its own.

## Public API

Grids are flat arrays indexed `(z * NY + y) * NX + x`, with `dims = [NX, NY, NZ]`.
Meshes are `{ positions, indices }` flat arrays.

| Export | Meaning |
|---|---|
| `dilate(src, dims)` | 3×3×3 binary dilation (new `Uint8Array`) |
| `distanceTransform(grid, dims, isFeature)` | Exact Euclidean distance in voxels to the nearest voxel where `isFeature(value)` (`Float64Array`) |
| `blur(a, dims)` | In-place separable 1-2-1 blur along each axis |
| `surfaceNets(phi, dims, origin, h)` | Mesh of the zero level set of `phi` (positive inside) on a grid of voxel size `h` starting at `origin` |
| `largestComponent(mesh)` | The connected piece with the most triangles, re-indexed |
| `taubin(mesh, iterations)` | In-place Taubin smoothing (λ 0.5, μ -0.53) |
| `vertexNormals(positions, indices)` | Area-weighted unit vertex normals |
| `signedVolume(positions, indices)` | Volume of a closed mesh; positive when its triangles face outward |

## How it works

- `distanceTransform` is Felzenszwalb & Huttenlocher's separable squared
  distance transform (lower envelope of parabolas), run along X, Y, then Z.
- `surfaceNets` places one vertex per grid cell whose corners straddle 0, at
  the average of its edge crossings, and one quad (two triangles) per grid
  edge that crosses, wound so normals point from positive to negative `phi`
  (outward).
- `taubin` alternates a shrinking Laplacian step (λ) with an inflating one (μ),
  which removes voxel stair-steps without the shrinkage of plain Laplacian
  smoothing.

## Depends on

none (pure JS).

## Used by

[fatLayer.mjs](fatLayer.md) (`envelope`), [synthesize.mjs](synthesize.md)
(`vertexNormals`), [build-body-model](../build-body-model.md) (`signedVolume`).

## Tests

[meshing.test](meshing.test.md).

## Gotchas / TODO

- Memory is several full-size typed arrays per grid; the trunk grid is 1-2
  million voxels.
- `largestComponent` counts triangles, not area.
