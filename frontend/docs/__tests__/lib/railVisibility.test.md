# `__tests__/lib/railVisibility.test.ts`

## Purpose

Unit tests for [railVisibility](../../lib/railVisibility.md), with fake timers.

## Public API

`describe('railVisibility')`:
- opens and tucks (`openRail`, `tuckRail`, `useRailOpen` via `renderHook`);
- tucks itself after `AUTO_TUCK_MS`, not a millisecond before;
- opening again restarts the timer;
- a manual tuck cancels the timer.

Does not cover: the rail's animation, the grip, or that screens call
`tuckRail` on scroll.

## How it works

`jest.useFakeTimers()`; each test starts from a tucked rail.

## Depends on

`@testing-library/react-native`.

## Used by

`npx jest`.

## Tests

n/a.

## Gotchas / TODO

none.
