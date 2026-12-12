# `features/home/hooks/useTodayWorkout.ts`

## Purpose

Today's workout for Home, read from the Workouts tab's storage.

## Public API

`useTodayWorkout(): { now: Date; workout: TodayWorkout | null }`. `now` is when
Home last came into view; `workout` is `null` until the first read.

## How it works

Reads `WORKOUT_STORAGE_KEYS.history` and `.currentSession` from AsyncStorage
every time Home comes into view: on tab focus (`useFocusEffect`), because tabs
stay mounted, and when the app returns to the foreground (`AppState`), because
the phone may have sat on Home overnight. Both values come from the same
moment, so the greeting, date and workout always agree. A read error falls
back to "not started".

## Depends on

`react-native` `AppState`, [today](../lib/today.md), [workouts constants](../../workouts/constants.md), `expo-router`,
`@react-native-async-storage/async-storage`.

## Used by

[HomeScreen](../screens/HomeScreen.md).

## Tests

[useTodayWorkout.test](../../../__tests__/features/home/hooks/useTodayWorkout.test.md);
the logic in [today.test](../../../__tests__/features/home/lib/today.test.md).

## Gotchas / TODO

Read-only: Home never writes workout data.
