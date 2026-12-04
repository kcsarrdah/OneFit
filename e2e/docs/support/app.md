# `support/app.ts`

## Purpose

Shared steps for the app specs: open a tab, pick a sidebar screen, and drag
the swipe-to-confirm bar.

## Public API

- `openTab(page, tab)`: opens `/` and taps the tab bar button named `tab`
  (`"Water"`, `"Fasting"`, `"Workouts"`, ...).
- `openSidebar(page, option)`: taps a glass sidebar option (`"History"`, ...).
- `swipeUp(page, label, distance)`: waits for the bar labelled `label` to rest
  at the bottom, then drags it up `distance` px with the mouse in 20 steps.

## How it works

`swipeUp` drives a real pointer drag, so React Native Gesture Handler's pan
gesture and Reanimated run as they do for a finger. The bar must be settled
first: after "Set N" the sheet lowers from full screen for ~420 ms, and a drag
that starts mid-animation does not log. `SWIPE_BAR` (104) mirrors `BAR` in
`frontend/components/ui/SwipeToConfirm.tsx` (no safe-area inset on web).
A drag of 600 px on an 812 px screen passes the 40% commit point; 120 px does not.

## Depends on

`@playwright/test`. The accessible names come from the app: tab buttons
(`ScrollableTabBar`), sidebar options (`VerticalTabBar`), and the bar's
`accessibilityLabel` (`SwipeToConfirm`).

## Used by

[water.spec](../app/water.spec.md), [fasting.spec](../app/fasting.spec.md), [workouts.spec](../app/workouts.spec.md).

## Tests

Exercised by every app spec.

## Gotchas / TODO

If `SwipeToConfirm`'s `BAR` changes, update `SWIPE_BAR`. If the bar gains a
safe-area inset on web, the wait never settles and the spec times out.
