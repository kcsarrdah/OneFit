# `lib/railVisibility.ts`

## Purpose

Whether the section rail is open or tucked to a sliver, shared between the
rail and the screens that scroll under it.

## Public API

- `AUTO_TUCK_MS = 3000`
- `openRail()`: open it and (re)start the auto-tuck timer.
- `tuckRail()`: tuck it now and cancel the timer.
- `useRailOpen(): boolean`: current state, re-renders on change.

## How it works

A module-level boolean with a listener set, read through
`useSyncExternalStore`. Opening always restarts a `setTimeout` that tucks
after `AUTO_TUCK_MS`. Starts open (the rail calls `openRail` on mount, which
arms the timer).

## Depends on

`react`.

## Used by

[SectionRail](../components/ui/SectionRail.md); `tuckRail` on scroll in
[PickNext](../features/workouts/components/PickNext.md),
[RoutinesScreen](../features/workouts/screens/RoutinesScreen.md),
[HistoryScreen](../features/workouts/screens/HistoryScreen.md),
[ParallaxScrollView](../components/ParallaxScrollView.md).

## Tests

[railVisibility.test](../__tests__/lib/railVisibility.test.md).

## Gotchas / TODO

Global state: one rail per app. Tests must reset it (`tuckRail`) between cases.
