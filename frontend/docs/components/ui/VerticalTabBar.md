# `components/ui/VerticalTabBar.tsx`

## Purpose

The current tab's sections (e.g. Workout, Routines, Exercises, History) and
the global options (Analytics, Settings): chooses the options and handles a
selection. [SectionRail](SectionRail.md) draws them.

## Public API

`VerticalTabBar()`: no props.

## How it works

- Options come from [NavigationContext](../../contexts/NavigationContext.md)
  `getSidebarOptions()` for the current mode (derived from the route); the
  `separator` entry is filtered out.
- On mount, or after a mode change resets the selection, the first option is
  selected (`setCurrentSidebarOption`).
- Selecting a mode option only sets `currentSidebarOption`; the tab's screen
  reads it and swaps content (see [WorkoutsTab](../../features/workouts/screens/WorkoutsTab.md)).
  A global option also calls `router.push(option.route)`. A light haptic on iOS.
- Passes `config.mode` to the rail as `tabKey`, so the rail opens when the
  tab changes.
- Returns `null` in focus mode or when the mode has no config.

## Depends on

[NavigationContext](../../contexts/NavigationContext.md), [SectionRail](SectionRail.md),
`expo-router`, `expo-haptics`.

## Used by

[SideBarLayout](SideBarLayout.md).

## Tests

none.

## Gotchas / TODO

- `/analytics` and `/settings` do not exist; pressing them lands on
  [+not-found](../../app/+not-found.md). The route strings are cast
  `as Href` because typed routes do not know them.
- Only Workouts reads `currentSidebarOption`. On Fasting, Water, Nutrition,
  Home, Habits and Explore the items highlight but change nothing.
- The name is historical: it is no longer a full sidebar but the rail.
