# `features/water/lib/hydrationStore.ts`

## Purpose

The one copy of today's water, shared by every screen that shows it (the Water
tab and Home's water card).

## Public API

| Export | What |
|---|---|
| `HydrationState` | `{ dailyGoal, logAmount, tally, isLoaded }` |
| `getHydration()` | The current state; the same object until something changes |
| `subscribeHydration(listener)` | Calls `listener` on every change; returns the unsubscribe |
| `logWater()` | Adds `logAmount` to today, starting a new day if the date moved on |
| `resetWater()` | Sets today's intake to 0 |

## How it works

- Memory is the truth while the app runs. Storage is read once, for the first
  listener, and after that only written, so an older save can never overwrite
  a newer tap.
- `tally` is a `DayTally` `{ day, intake }` ([hydration](hydration.md)), so the
  intake always knows which local day it counts for.
- Load: goal and log amount (or defaults), then, once per device, UTC day keys
  move to local ones ([migrateToLocalDays](hydration.md)) and `aquaViz_dayKeys`
  becomes `'local'`. The stored intake counts only if its day is today
  ([rollover](hydration.md)).
- Every change writes `currentIntake`, `intakeDate` and that day's history
  entry. Storage work runs through one promise queue, so two quick changes
  cannot interleave their history read-modify-write.
- While there are listeners, an `AppState` listener rolls the day over when the
  app returns to the foreground.
- When the last listener leaves, the state clears and the next one loads again,
  after any save still queued.

## Depends on

`@react-native-async-storage/async-storage`, `react-native` `AppState`,
[hydration](hydration.md), [constants](../constants.md).

## Used by

[useHydration](../hooks/useHydration.md).

## Tests

Through the hook: [useHydration.test](../../../__tests__/features/water/hooks/useHydration.test.md).

## Gotchas / TODO

- `logWater` and `resetWater` do nothing until the stored tally has loaded.
- Nothing else may write the `aquaViz_*` keys while the app runs; the store
  would not see it.
- With the app open in the foreground over midnight and no tap, the screens
  show yesterday's total until the next log or foreground return.
