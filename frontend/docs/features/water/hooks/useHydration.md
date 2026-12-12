# `features/water/hooks/useHydration.ts`

## Purpose

Today's water intake, the daily goal and the amount one tap logs, for any
screen that needs them.

## Public API

`useHydration()` returns `{ dailyGoal, intake, logAmount, isLoaded, logWater(), resetWater() }`.

## How it works

Reads the shared [hydrationStore](../lib/hydrationStore.md) with
`useSyncExternalStore`, so every screen shows the same count. Loading, saving
and the day rollover live in the store.

## Depends on

[hydrationStore](../lib/hydrationStore.md).

## Used by

[WaterScreen](../screens/WaterScreen.md), [WaterCard](../../home/components/WaterCard.md).

## Tests

[useHydration.test](../../../__tests__/features/water/hooks/useHydration.test.md);
pure parts in [hydration.test](../../../__tests__/features/water/lib/hydration.test.md).

## Gotchas / TODO

- No undo of a single log, only reset.
- No setters for goal or log amount.
