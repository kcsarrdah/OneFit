# `components/ui/SectionRail.tsx`

## Purpose

The tab's sections as a slim liquid-glass icon rail on the left edge. It
floats over content and takes no layout space; so it never sits on content
for long, it tucks away to a thin sliver with a chalk grip.

## Public API

`SectionRail({ options, current, tabKey, onSelect, isGlobal })`

| Prop | Type | Meaning |
|---|---|---|
| `options` | `SidebarOption[]` | Items to show, in order (no separators). |
| `current` | `string \| null` | Id of the active item. |
| `tabKey` | `string` | Changes when the tab changes; the rail opens then. |
| `onSelect` | `(option) => void` | Called on tap. |
| `isGlobal` | `(option) => boolean` | Global items get the muted icon colour. |

## How it works

- Placement: an absolute area from the top of the tab content down to
  `insets.bottom + 80` (the floating tab bar), with the rail centred in it
  (`justifyContent: 'center'`), 8 pt from the edge. 52 pt wide, 48 pt per
  item, icons only (each item keeps `accessibilityLabel`).
- Open or tucked comes from [railVisibility](../../lib/railVisibility.md).
  It opens when `tabKey` changes, tucks when a list starts scrolling
  (`tuckRail` from the screens) or after `AUTO_TUCK_MS`. Tapping an item
  restarts the timer.
- Swipe: dragging the open rail left moves it with the finger (clamped);
  let go past 24 pt or faster than 400 pt/s and it tucks, else it springs
  back. A rightward swipe on the tucked edge strip opens it, as a tap does.
  The drag lives in its own wrapping view (`dragStyle`), because an
  animation and a number cannot be added in one transform.
- Tucked: the rail springs left (`damping 22, stiffness 260`) until 6 pt
  shows, the icons fade out (160 ms) and stop taking touches, and a 4×40
  chalk grip fades in. A 28 pt wide invisible strip over the edge opens it
  again ("Show sections" for screen readers).
- Reduce Motion: positions and fades jump instead of animating.
- Glass from [GlassPanel](GlassPanel.md); active item on
  `GlassmorphismColors.dark.activeFill`; badge is a red dot.

## Depends on

[GlassPanel](GlassPanel.md), [IconSymbol](IconSymbol.md), [railVisibility](../../lib/railVisibility.md),
[Colors](../../constants/Colors.md), `react-native-reanimated`, `react-native-safe-area-context`.

## Used by

[VerticalTabBar](VerticalTabBar.md).

## Tests

The open/tuck logic: [railVisibility.test](../../__tests__/lib/railVisibility.test.md). The component: none.

## Gotchas / TODO

- `TAB_BAR_SPACE` (80) must match the tab bar's height plus its gap in
  [ScrollableTabBar](ScrollableTabBar.md).
- Only screens that call `tuckRail` on scroll tuck it early; a new list
  screen should add `onScrollBeginDrag={tuckRail}`.
- `option.icon as any`: icons are not type-checked against the
  [IconSymbol](IconSymbol.md) map.
