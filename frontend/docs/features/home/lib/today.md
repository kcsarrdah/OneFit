# `features/home/lib/today.ts`

## Purpose

Pure helpers for Home: the greeting, the date line, and what today's workout
looks like.

## Public API

- `greeting(now?)`: "Good morning" before 12, "Good afternoon" before 17, then "Good evening".
- `dateLine(now?)`: "Friday 4 December" (`en-GB`, weekday + day + month).
- `lastWorkoutDay(iso, now?)`: "today", "yesterday", a weekday within the last week, else "20 Nov".
- `todayWorkout(history, session, now?) => TodayWorkout`:
  - `{ state: 'done', sets, exercises, minutes }` when one or more workouts were saved today (summed);
  - `{ state: 'active', sets, exercises }` when the open session started today and has completed sets;
  - `{ state: 'none', last }` otherwise, `last` being the newest saved workout (`{ day, sets }`) or `null`.
- Types `StoredSession` (`{ exercises, startTime }`, as Workouts stores it) and `TodayWorkout`.

## How it works

Day comparisons use local calendar days. `history` must be newest first (as
[useWorkoutHistory](../../workouts/hooks/useWorkoutHistory.md) stores it).

## Depends on

[workouts types](../../workouts/types.md).

## Used by

[useTodayWorkout](../hooks/useTodayWorkout.md), [HomeScreen](../screens/HomeScreen.md).

## Tests

[today.test](../../../__tests__/features/home/lib/today.test.md).

## Gotchas / TODO

The greeting and date use the device clock and locale formatting; they do not
re-render on their own at midnight (Home re-renders on focus).
