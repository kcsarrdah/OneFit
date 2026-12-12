# `features/home/screens/HomeScreen.tsx`

## Purpose

Home: today at a glance. Replaced the Expo starter screen.

## Public API

`HomeScreen()`, re-exported by [app/(tabs)/index](../../../app/(tabs)/index.md).

## How it works

A scroll view with the shared `ScreenGutter`: a centred
[ScreenTitle](../../../components/ui/ScreenTitle.md) greeting and the date (from
[useTodayWorkout](../hooks/useTodayWorkout.md)'s `now`), then
cards in priority order: [WorkoutCard](../components/WorkoutCard.md),
Nutrition ([HomeCard](../components/HomeCard.md): "Nothing logged · Meal
logging is coming next", opens Nutrition), [WaterCard](../components/WaterCard.md).
Cards open their tab with `router.navigate`. Starting a scroll tucks the
section rail.

## Depends on

[useTodayWorkout](../hooks/useTodayWorkout.md), [today](../lib/today.md), the cards,
[ScreenTitle](../../../components/ui/ScreenTitle.md), [railVisibility](../../../lib/railVisibility.md),
[Colors](../../../constants/Colors.md), `expo-router`.

## Used by

[app/(tabs)/index](../../../app/(tabs)/index.md).

## Tests

Logic: [today.test](../../../__tests__/features/home/lib/today.test.md). Screen: none.

## Gotchas / TODO

- Nutrition is a placeholder card until meal logging ships.
- Fasting and other trackers are not on Home yet (owner's order: Workout, Nutrition, Water first).
