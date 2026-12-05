# `__tests__/features/workouts/lib/rest.test.ts`

## Purpose

Unit tests for [rest](../../../../features/workouts/lib/rest.md), the rest
countdown maths. 3 tests.

## Public API

| `describe` | Tests | Covers |
|---|---|---|
| `restRemaining` | 2 | Whole seconds counted down (999 ms still shows the full time); stops at 0 |
| `formatRestClock` | 1 | `m:ss` with padded seconds, including `0:00` |

## How it works

Pure functions with fixed timestamps, no mocks or timers.

## Depends on

`@/features/workouts/lib/rest`.

## Used by

`npx jest`.

## Tests

This is a test file.

## Gotchas / TODO

Not covered: the 250 ms tick and the end-of-rest haptic in
[RestScreen](../../../../features/workouts/components/RestScreen.md) (no
component tests).
