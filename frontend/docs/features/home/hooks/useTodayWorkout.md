# `features/home/hooks/useTodayWorkout.ts`

## Purpose

Today's workout for Home, read from the Workouts tab's storage.

## Public API

`useTodayWorkout(): TodayWorkout | null` (`null` until the first read).

## How it works

Reads `WORKOUT_STORAGE_KEYS.history` and `.currentSession` from AsyncStorage
every time Home comes into view (`useFocusEffect`), because tabs stay mounted
and a load on mount alone would go stale. A read error falls back to "not
started".

## Depends on

[today](../lib/today.md), [workouts constants](../../workouts/constants.md), `expo-router`,
`@react-native-async-storage/async-storage`.

## Used by

[HomeScreen](../screens/HomeScreen.md).

## Tests

The logic is in [today.test](../../../__tests__/features/home/lib/today.test.md); the hook: none.

## Gotchas / TODO

Read-only: Home never writes workout data.
