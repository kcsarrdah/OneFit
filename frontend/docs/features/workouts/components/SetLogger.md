# `features/workouts/components/SetLogger.tsx`

## Purpose

Logs one exercise's sets, Robinhood style. Two huge numbers start from this
exercise's own last set; steppers nudge them; the accent sheet at the bottom
is swiped up to log. The sheet fills the screen and the rest screen carries on
in that colour. "Set N" lowers the colour back into the bar, numbers kept.

## Public API

`SetLogger(props)`:

| Prop | Type | Meaning |
|---|---|---|
| `exercise` | `Exercise` | |
| `today` | `WorkoutSet[]` | Completed sets for it in this workout |
| `last` | `LastPerformance \| null` | Last time's sets |
| `unit` | `WeightUnit` | |
| `onLog` | `(weight, reps) => void` | |
| `onUndo` | `() => void` | Remove the set just logged |
| `onBack` | `() => void` | Back to "What's next?" |
| `restSeconds` | `number` = 120 | Rest countdown |

## How it works

- State: `numbers` (`SetNumbers`, from [startingSet](../lib/setLogging.md)
  on mount), `phase` (`'enter' | 'returning' | 'resting'`), `restStartedAt`.
- `enter` / `returning`: [SwipeToConfirm](../../../components/ui/SwipeToConfirm.md)
  ("Swipe up to log", `enterFromFull` when returning) around
  [SetEntryScreen](SetEntryScreen.md).
- Confirm: `onLog(weight, reps)`, record the time, `phase = 'resting'`.
- `resting`: [RestScreen](RestScreen.md). "Set N+1" sets `phase = 'returning'`
  (the sheet lowers back into the bar, numbers kept); "Undo" calls `onUndo`
  and returns; "Next exercise" calls `onBack`.

## Depends on

[SwipeToConfirm](../../../components/ui/SwipeToConfirm.md), [SetEntryScreen](SetEntryScreen.md),
[RestScreen](RestScreen.md), [setLogging](../lib/setLogging.md).

## Used by

[WorkoutScreen](../screens/WorkoutScreen.md) (keyed by session entry id).

## Tests

none.

## Gotchas / TODO

- After Undo the numbers stay as typed, not reset to the previous set.
- See [RestScreen](RestScreen.md) for the status bar, clock and timer notes.
