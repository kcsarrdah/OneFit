# `constants/Fonts.ts`

## Purpose

Font family names. Oswald is the display voice (headings, big numbers,
action labels); body text stays in the platform sans.

## Public API

- `Fonts = { display: 'Oswald_600SemiBold', displayBold: 'Oswald_700Bold' } as const`.
- `displayLineHeight(fontSize)`: the line height for large Oswald numbers,
  `round(fontSize * 1.25)`. Use it for every big number.

## How it works

The names must match the keys passed to `useFonts` in
[app/_layout](../app/_layout.md), which loads them from
`@expo-google-fonts/oswald`.

## Depends on

nothing.

## Used by

[SwipeToConfirm](../components/ui/SwipeToConfirm.md), [BigNumber](../components/ui/BigNumber.md),
[PickNext](../features/workouts/components/PickNext.md), [SetLogger](../features/workouts/components/SetLogger.md),
[WaterScreen](../features/water/screens/WaterScreen.md), [FastComplete](../features/fasting/components/FastComplete.md),
and the other display headings. `displayLineHeight`: BigNumber, SetLogger's
rest clock, WaterScreen, FastComplete.

## Tests

none.

## Gotchas / TODO

- Oswald's digits are taller than a tight line box. Below about 1.12x the
  font size iOS clips the tops of big numbers (web does not, so it only shows
  on device). Use `displayLineHeight` rather than a hand-picked line height.
