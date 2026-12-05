# `features/workouts/lib/rest.ts`

## Purpose

Pure helpers for the rest countdown shown after a set is logged. No React.

## Public API

| Export | Signature | Does |
|---|---|---|
| `restRemaining` | `(now, startedAt, seconds) => number` | Whole seconds left (ms timestamps in), floored, never below 0 |
| `formatRestClock` | `(remaining) => string` | `m:ss`: `2:00`, `0:05` |

## How it works

`restRemaining` floors the elapsed time, so the clock shows `2:00` for the
whole first second, like a kitchen timer.

## Depends on

none.

## Used by

[RestScreen](../components/RestScreen.md).

## Tests

[rest.test](../../../__tests__/features/workouts/lib/rest.test.md).

## Gotchas / TODO

none.
