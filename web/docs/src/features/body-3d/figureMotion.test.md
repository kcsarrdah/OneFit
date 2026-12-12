# `src/features/body-3d/figureMotion.test.ts`

## Purpose

Unit tests for [figureMotion](figureMotion.md).

## Public API

- `easeFactor`: 0 for no time, near 1 for long frames, and the same result
  over one second at 30 and 60 fps.
- `revealHeight`: starts below the pedestal, is halfway at the midpoint,
  reaches the top of the figure, scales with height, jumps to 99 when done.
- `sweepAt`: runs bottom to top with no strength at either end; peaks at 3 in
  the middle with the band three quarters of the way up (ease-out).
- `fatLayerTargets`: volume over weighted area, thinner on a bigger figure
  (÷ scale³), 0 without fat envelopes.

Not covered: that BodyModel feeds these into the right uniforms (needs WebGL).

## How it works

Plain numbers, no mocks.

## Depends on

Vitest.

## Used by

`npm test`.

## Tests

n/a.

## Gotchas / TODO

none.
