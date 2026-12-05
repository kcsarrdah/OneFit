# `components/ui/AppHeader.tsx`

## Purpose

The "OneFit" bar above the tabs.

## Public API

`AppHeader()`.

## How it works

A plain view: top safe-area padding, a 44 pt row with the centred title
(17 pt semibold), ground background and a hairline border.

## Depends on

[Colors](../../constants/Colors.md), `react-native-safe-area-context`.

## Used by

[SideBarLayout](SideBarLayout.md), which drops it in focus mode.

## Tests

none.

## Gotchas / TODO

It replaces the native stack header on purpose: toggling the native header
on iOS (it hid in focus mode) left the content at its old height, so after
logging a set the bottom of What's next (search and Finish) sat under the tab
bar.
