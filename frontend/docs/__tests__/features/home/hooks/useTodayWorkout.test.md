# `__tests__/features/home/hooks/useTodayWorkout.test.ts`

## Purpose

Hook test for [useTodayWorkout](../../../../features/home/hooks/useTodayWorkout.md). 1 test.

## Public API

| Test | Covers |
|---|---|
| starts the new day when the app comes back to the foreground | A workout finished at 20:00 shows as done; at 07:30 the next day, after `AppState` turns `active`, it is "not started" with yesterday's workout as the last one, and `now` is the new day |

## How it works

Fake `Date` (with `setTimeout` left real), `expo-router`'s `useFocusEffect`
mocked as a plain effect, and the `AppState` listeners called by hand.

## Depends on

`@testing-library/react-native`, [setup](../../../setup.md).

## Used by

`npx jest`.

## Tests

This is a test file.

## Gotchas / TODO

Not covered: the reload on tab focus, and the read error fallback.
