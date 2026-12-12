# `features/home/components/WorkoutCard.tsx`

## Purpose

Today's workout on Home.

## Public API

`WorkoutCard({ today: TodayWorkout, onOpen: () => void })`.

## How it works

- Not started: "Not started", the last session ("Last: Monday · 18 sets") or
  "Your first one starts here", and an orange **Start**: the screen's one
  primary action.
- In progress: "In progress · 2 sets", "1 exercise so far"; the row opens Workouts.
- Done: "Done · 18 sets" with a check, "5 exercises · 52 min"; the row opens Workouts.

## Depends on

[HomeCard](HomeCard.md), [Button](../../../components/ui/Button.md), [today](../lib/today.md).

## Used by

[HomeScreen](../screens/HomeScreen.md).

## Tests

The states come from [today.test](../../../__tests__/features/home/lib/today.test.md); the component: none.

## Gotchas / TODO

Start only opens the Workouts tab; it does not start a session by itself.
