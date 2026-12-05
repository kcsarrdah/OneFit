# `src/features/body-3d/figureMotion.ts`

## Purpose

The per-frame maths of the figure's animation, free of three.js so it can be
unit-tested: easing, the intro reveal, the selection light sweep and the fat
layer's shader targets.

## Public API

| Export | Meaning |
|---|---|
| `REVEAL_SECONDS` | `1.9`: length of the intro reveal |
| `SWEEP_SECONDS` | `0.75`: length of the selection sweep |
| `VISCERAL_BULGE` | `0.3`: share of visceral volume that shows as belly bulge |
| `interface FatAreas` | `{ weightedArea, visceralArea, weightMax }`, summed from the fat nodes' extras |
| `easeFactor(delta, rate)` | `1 - exp(-rate·delta)`: fraction of the remaining distance to cover this frame, frame-rate independent |
| `revealHeight(t, scaleY)` | `uReveal` for progress `t`: cubic ease-in-out from 5 cm below the pedestal to the top of the figure (`scaleY × 1.75 + 0.1`), then `99` once `t ≥ 1` |
| `sweepAt(from, to, t)` | `{ height, amount }`: the band eases out from `from` to `to`; strength `3·sin(πt)` |
| `fatLayerTargets(areas, fat, scaleY, scaleXZ)` | `{ fatScale, visc }` for `uFatScale` and `uVisc` |

## How it works

`fatLayerTargets` turns litres into shader thickness. Since
`weightedArea = Σ area × weight` (baked by
[fatLayer.mjs](../../../scripts/lib/fatLayer.md)),
`fatScale = subcutaneousL/1000 × weightMax / (weightedArea × sy × sxz²)` makes
the surface integral of the thickness equal the subcutaneous volume, corrected
for the figure's scale. `visc = visceralL/1000 × VISCERAL_BULGE /
(visceralArea × sy × sxz²)`. Both are 0 when the model has no fat areas.

## Depends on

none.

## Used by

[BodyModel](BodyModel.md); `FatAreas` by [figure](figure.md).

## Tests

[figureMotion.test](figureMotion.test.md).

## Gotchas / TODO

- `revealHeight` assumes the figure is about 1.75 m tall at `scaleY = 1`.
