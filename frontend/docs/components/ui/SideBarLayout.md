# `components/ui/SideBarLayout.tsx`

## Purpose

The tabs' frame: the "OneFit" header, then the screen with the section rail
floating over it.

## Public API

`SidebarLayout({ children })`.

## How it works

A column on the iron ground: [AppHeader](AppHeader.md) (left out in focus
mode), then a row with [VerticalTabBar](VerticalTabBar.md) (absolutely
positioned, so it takes no width) and a `flex: 1` view holding `children`.

## Depends on

[VerticalTabBar](VerticalTabBar.md), [Colors](../../constants/Colors.md),
[useColorScheme](../../hooks/useColorScheme.md).

## Used by

[app/(tabs)/_layout](../../app/(tabs)/_layout.md).

## Tests

none.

## Gotchas / TODO

The file is `SideBarLayout.tsx` but the export is `SidebarLayout`.
