# `components/ui/GlassPanel.tsx`

## Purpose

The liquid glass behind a floating panel: a real blur of what is underneath,
the iron tint over it, and a light rim, so panels are see-through but still
easy to find and read.

## Public API

`GlassPanel({ radius }: { radius: number })`: fills its parent (absolute).

## How it works

- `BlurView` (`tint="dark"`, intensity `GlassmorphismColors.dark.blur`, 40),
  then a `View` with the 38% iron `tint`, inside a clipping view with the
  hairline `rim` border and `borderRadius: radius`.
- It clips itself so the parent can keep `overflow: visible` and its shadow.
- `pointerEvents="none"`: touches go to the panel's buttons.

## Depends on

[Colors](../../constants/Colors.md) (`GlassmorphismColors`), `expo-blur`.

## Used by

[ScrollableTabBar](ScrollableTabBar.md), [SectionRail](SectionRail.md).

## Tests

none.

## Gotchas / TODO

- `expo-blur` on Android is less faithful (and experimental); the tint keeps
  it readable either way.
