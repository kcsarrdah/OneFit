# `features/home/components/WaterCard.tsx`

## Purpose

Today's water on Home, with a one-tap "+ 250".

## Public API

`WaterCard()`.

## How it works

Uses [useHydration](../../water/hooks/useHydration.md), the same hook as the
Water tab, which keeps every copy in step after a save. Shows
"1,750 / 2,000 ml", "250 ml to go" or "Goal reached", an outlined "+ <log
amount>" button and an 8 pt bar in water blue (`WaterColors.high`) with a
progressbar role. Renders nothing until the hook has loaded.

## Depends on

[HomeCard](HomeCard.md), [Button](../../../components/ui/Button.md),
[useHydration](../../water/hooks/useHydration.md), [hydration](../../water/lib/hydration.md),
[Colors](../../../constants/Colors.md), [Fonts](../../../constants/Fonts.md).

## Used by

[HomeScreen](../screens/HomeScreen.md).

## Tests

The sync: [useHydration.test](../../../__tests__/features/water/hooks/useHydration.test.md). The component: none.

## Gotchas / TODO

The blue is the water, not UI, so the one-accent rule does not apply to it.
