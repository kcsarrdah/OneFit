# `scripts/lib/fatLayer.test.mjs`

## Purpose

Unit tests for the fat distribution and baking in [fatLayer.mjs](fatLayer.md).

## Public API

- `fatLandmarks`: hip and shoulder heights are the left/right averages.
- `fatWeight`: the lower belly holds more than the chest and is the only place
  with a visceral share; the skull stays nearly bare; the back of the upper arm
  holds over 4× the hand; the thigh over 4× the foot.
- `bakeFatWeights`: bytes are `w / FAT_WEIGHT_MAX` and the visceral share,
  matching `fatWeight`.
- `fatAreas`: a unit square's area and weighted areas, with corner bytes
  averaged per triangle.

Not covered: `envelope` (needs real anatomy; its parts are in
[meshing.test](meshing.test.md)), and agreement with the panel's
`fatSiteThickness` factors in [profile](../../src/features/body-3d/profile.md).

## How it works

Joint positions roughly matching the built model, as in
[rig.test](rig.test.md).

## Depends on

Vitest.

## Used by

`npm test`.

## Tests

n/a.

## Gotchas / TODO

none.
