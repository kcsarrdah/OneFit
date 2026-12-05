# `src/features/body-3d/LeaderOverlay.tsx`

## Purpose

The SVG the leader line is drawn into. Split out of [BodyViewer](BodyViewer.md).

## Public API

`LeaderOverlay({ leader }: { leader: RefObject<LeaderElements> })`: renders the
SVG and stores its polyline and two circles in `leader.current`
([useLeaderLine](useLeaderLine.md) writes to them every frame).

## How it works

Portalled to `<body>`: fixed, full viewport, `pointer-events: none`, `z-20`,
`aria-hidden`. Portalling is required because the stage panel's
`backdrop-filter` would otherwise become the containing block for
`position: fixed`. The group starts at opacity 0. The polyline uses
`pathLength=1` with a dash array of 1 so the draw-on is a dash offset from 1 to
0; it glows with an accent drop shadow. The anchor dot pulses (`.leader-dot`
in [index.css](../../index.css.md)); the end dot appears when the line is drawn.

## Depends on

`react-dom` (`createPortal`), [useLeaderLine](useLeaderLine.md) (type).

## Used by

[BodyViewer](BodyViewer.md).

## Tests

none.

## Gotchas / TODO

none.
