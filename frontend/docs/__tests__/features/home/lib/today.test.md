# `__tests__/features/home/lib/today.test.ts`

## Purpose

Unit tests for [today](../../../../features/home/lib/today.md).

## Public API

- `greeting`: morning, afternoon and evening boundaries.
- `dateLine`: "Friday 4 December".
- `lastWorkoutDay`: today, yesterday, weekday within a week, date after.
- `todayWorkout`: done (sums several workouts saved today), active (today's
  open session with completed sets), ignores an old or empty session, none
  with and without history.

Does not cover the hook's storage reads or the cards' rendering.

## How it works

Fixed dates (`2026-12-04T18:30`), small builders for sessions and saved workouts.

## Depends on

[today](../../../../features/home/lib/today.md).

## Used by

`npx jest`.

## Tests

n/a.

## Gotchas / TODO

Date formatting depends on the `en-GB` locale data in Node.
