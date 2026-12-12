# `features/home/components/HomeCard.tsx`

## Purpose

One tracker on Home: an Oswald label, a big status line and a muted detail.

## Public API

`HomeCard({ title, badge?, status, detail, onPress?, action?, accessibilityLabel?, children? })`

| Prop | Meaning |
|---|---|
| `title` | Label, e.g. "Workout" (uppercase Oswald, muted). |
| `badge` | Small marker beside the title (e.g. a check when done). |
| `status` / `detail` | Big Oswald 28 line (shrinks to fit) and a 13 pt muted line. |
| `onPress` | Makes the status row a link with a chevron. |
| `action` | Right-hand control when the row is not a link. |
| `children` | Extra content under the row (e.g. Water's bar). |

## How it works

Card on `card` (#1d1916), radius 18; the row is at least 48 tall. With
`onPress` the row is a `Pressable` (dims while pressed) with a button role and
`"<title>: <status>"` as its label.

## Depends on

[IconSymbol](../../../components/ui/IconSymbol.md), [Colors](../../../constants/Colors.md),
[Fonts](../../../constants/Fonts.md).

## Used by

[WorkoutCard](WorkoutCard.md), [WaterCard](WaterCard.md), [HomeScreen](../screens/HomeScreen.md) (Nutrition).

## Tests

none.

## Gotchas / TODO

none.
