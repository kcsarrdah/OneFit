# `features/workouts/components/RestScreen.tsx`

## Purpose

The confirmation after a set is logged: full screen in the accent colour the
swipe filled it with, with a rest countdown readable from across the gym.

## Public API

`RestScreen(props)`:

| Prop | Type | Meaning |
|---|---|---|
| `exerciseName` | `string` | Header text |
| `today` | `WorkoutSet[]` | Sets logged so far, the last being the one just logged |
| `unit` | `WeightUnit` | |
| `startedAt` | `number` | When the rest started (ms) |
| `seconds` | `number` | Rest length |
| `onNextSet` | `() => void` | "Set N+1" |
| `onUndo` | `() => void` | Header "Undo" |
| `onNextExercise` | `() => void` | "Next exercise" and the back chevron |

## How it works

- Near-black ink on the orange (7.6:1). "SET N LOGGED", the weight × reps,
  then the clock: [restRemaining](../lib/rest.md) re-read every 250 ms,
  shown with [formatRestClock](../lib/rest.md) in Oswald 128 and a draining
  bar. The label turns from "Rest" to "Go" at 0 and a warning haptic fires
  (not on web).
- Chips of today's sets, then two buttons: "Next exercise" (outline) and
  "Set N+1".
- `accessibilityRole="timer"` on the clock block, labelled "Rest, m:ss left"
  or "Rest over".

## Depends on

[Button](../../../components/ui/Button.md), [IconSymbol](../../../components/ui/IconSymbol.md),
[rest](../lib/rest.md), [setLogging](../lib/setLogging.md), [Colors](../../../constants/Colors.md),
[Fonts](../../../constants/Fonts.md), `expo-haptics`, `expo-status-bar`.

## Used by

[SetLogger](SetLogger.md).

## Tests

none (the clock maths is covered by [rest.test](../../../__tests__/features/workouts/lib/rest.test.md)).

## Gotchas / TODO

- Renders `<StatusBar style="dark" />` so the clock and battery stay readable
  on the orange; the app's light style comes back when it unmounts.
- The clock uses `displayLineHeight(128)`; a tighter line clipped the digits
  on iOS and let the REST label overlap them.
- The interval keeps ticking every 250 ms after reaching 0 until the screen
  is left.
- The rest timer is not persisted and does not notify in the background
  (`expo-notifications` is installed but unused).
