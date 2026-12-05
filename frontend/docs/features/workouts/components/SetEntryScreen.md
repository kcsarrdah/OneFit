# `features/workouts/components/SetEntryScreen.tsx`

## Purpose

The set being entered, inside [SetLogger](SetLogger.md)'s swipe-to-log sheet:
the exercise, what was done last, two huge numbers and their steppers.

## Public API

`SetEntryScreen(props)`:

| Prop | Type | Meaning |
|---|---|---|
| `exercise` | `Exercise` | |
| `today` | `WorkoutSet[]` | Completed sets for it in this workout |
| `last` | `LastPerformance \| null` | Last time's sets |
| `unit` | `WeightUnit` | |
| `numbers` | `SetNumbers` | `{ weight, reps }`, owned by SetLogger so they survive the rest screen |
| `setNumbers` | `Dispatch<SetStateAction<SetNumbers>>` | |
| `onBack` | `() => void` | Back to "What's next?" |

## How it works

- Header: back chevron ("Back to exercises"), "Set N".
- The exercise name in Oswald, up to two lines (tap = back, labelled
  "<name>, change exercise"), and [setsLine](../lib/setLogging.md) under it.
- Two [BigNumber](../../../components/ui/BigNumber.md)s: weight (caption from
  [weightCaption](../lib/setLogging.md), max 500 kg / 1100 lbs, decimals)
  and reps (max 200, rounded, at least 1).
- Two [Stepper](../../../components/ui/Stepper.md)s: weight by
  [weightStep](../lib/setLogging.md), reps by 1 (1 to 200), both via `nudge`.

## Depends on

[BigNumber](../../../components/ui/BigNumber.md), [Stepper](../../../components/ui/Stepper.md),
[IconSymbol](../../../components/ui/IconSymbol.md), [setLogging](../lib/setLogging.md),
[Colors](../../../constants/Colors.md), [Fonts](../../../constants/Fonts.md).

## Used by

[SetLogger](SetLogger.md).

## Tests

none (its text comes from tested [setLogging](../lib/setLogging.md) helpers).

## Gotchas / TODO

- Both the back chevron and the title go back; only the title says so in its
  label.
