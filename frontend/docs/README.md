# OneFit app docs

One Markdown file per source and test file in `frontend/`, mirroring the tree
(`features/workouts/components/SetLogger.tsx` →
`docs/features/workouts/components/SetLogger.md`). Code extensions are dropped
(`.ts`, `.tsx`, `.js`; `IconSymbol.ios.tsx` → `IconSymbol.ios.md`,
`setLogging.test.ts` → `setLogging.test.md`); other files keep theirs
(`app.json` → `app.json.md`). Every doc follows [`_TEMPLATE.md`](_TEMPLATE.md).
Test coverage, how to run the checks and the last results:
[`tests/README.md`](tests/README.md). Setup and commands: [`../README.md`](../README.md).

## Architecture

```
app/_layout.tsx          GestureHandlerRootView > ThemeProvider > (fonts) > NavigationProvider
                         > navigation theme > Stack (header "OneFit", hidden in focus mode)
app/(tabs)/_layout.tsx   SidebarLayout (VerticalTabBar, floating) > Tabs (tabBar = ScrollableTabBar, floating)
app/(tabs)/<tab>.tsx     one line: export { XScreen as default } from '@/features/<x>/screens/XScreen'
features/<x>/            screens/ → components/ → hooks/ (state + AsyncStorage) → lib/ (pure, tested)
components/ui/           shared primitives: Button, Card, Dialog, Input, Stepper, BigNumber, SwipeToConfirm, ...
constants/               Colors (iron), Fonts (Oswald)
```

**Routes are thin.** expo-router builds routes from `app/`. Each feature tab
file is a one-line re-export of a screen in `features/` (`home`, `fasting`,
`water`, `nutrition`, `workouts`). Habits is still a placeholder with its
content inline.

**Feature folders.** `features/<feature>/` owns everything for one product
area: `screens/` (compose, little logic), `components/`, `hooks/` (state and
storage), `lib/` (pure functions with unit tests), `constants.ts`, `types.ts`.
Inside a feature use relative imports; from outside use `@/features/...`.
Code shared by several features goes to `components/ui`, `hooks/`,
`constants/` or `contexts/`.

**Navigation.** Three layers, all floating:

- The **"OneFit" header** ([AppHeader](components/ui/AppHeader.md)), drawn by
  [SideBarLayout](components/ui/SideBarLayout.md) and left out in focus mode.
- The **liquid glass tab bar** ([ScrollableTabBar](components/ui/ScrollableTabBar.md))
  along the bottom: six tabs (Home, Fasting, Water, Habits, Nutrition, Workouts), horizontally scrollable; it scrolls the
  active tab into view.
- The **section rail** ([VerticalTabBar](components/ui/VerticalTabBar.md) →
  [SectionRail](components/ui/SectionRail.md)): slim liquid-glass icons on
  the left edge, centred between header and tab bar, driven by [NavigationContext](contexts/NavigationContext.md):
  the route sets `currentMode`, the mode's config lists the sidebar options,
  and a tap sets `currentSidebarOption`. Screens switch content on that value
  (only [WorkoutsTab](features/workouts/screens/WorkoutsTab.md) does today:
  Workout, Routines, Exercises, History). Global options (Analytics,
  Settings) `router.push` to routes that do not exist yet. The rail opens when
  the tab changes and tucks to a sliver with a chalk grip when a list scrolls
  or after 3 s ([railVisibility](lib/railVisibility.md)); tap the grip to
  open it.
- **Focus mode** (`setFocusMode(true)`, set by [WorkoutScreen](features/workouts/screens/WorkoutScreen.md)
  while a set is being logged and by [FastingScreen](features/fasting/screens/FastingScreen.md)
  while a finished fast takes over) hides the header, tab bar and sidebar.

The glass is real: [GlassPanel](components/ui/GlassPanel.md) blurs what is
underneath and lays a 38% iron tint and a light rim over it. Both bars float
over content and take no space: screens use the same `ScreenGutter` (24 pt)
on both sides and centre their content.

**Theming.** Dark only. [Colors](constants/Colors.md) defines the iron
palette (warm near-black `#0b0908`, chalk `#f3ece4`, one orange accent
`#ff6a1f` for actions) and exports it as both `Colors.light` and
`Colors.dark`, so older code that asks for `'light'` still gets iron.
[ThemeContext](contexts/ThemeContext.md) always reports `'dark'`. Water uses
its own blues (`WaterColors`). Display type is Oswald ([Fonts](constants/Fonts.md),
loaded in `app/_layout`); body text is the platform sans. Newer screens use
`Colors.dark` and `Fonts` directly; older ones go through
[useThemeColor](hooks/useThemeColor.md) / `ThemedText`.

**Storage.** Everything is on the device in AsyncStorage (JSON):

| Feature | Keys | Doc |
|---|---|---|
| Workouts | `workout_current_session`, `workout_history`, `custom-routines`, `workout_weight_unit` | [useWorkoutSession](features/workouts/hooks/useWorkoutSession.md), [useWorkoutHistory](features/workouts/hooks/useWorkoutHistory.md), [useCustomRoutines](features/workouts/hooks/useCustomRoutines.md), [useWeightUnit](features/workouts/hooks/useWeightUnit.md) |
| Fasting | `fastingTimerState` | [useFastingTimer](features/fasting/hooks/useFastingTimer.md) |
| Water | `aquaViz_dailyGoal`, `aquaViz_defaultLogAmount`, `aquaViz_currentIntake`, `aquaViz_intakeDate`, `aquaViz_hydrationHistory`, `aquaViz_dayKeys` | [hydrationStore](features/water/lib/hydrationStore.md) |
| Theme | `theme-preference` (stored, not applied) | [ThemeContext](contexts/ThemeContext.md) |

**Backend.** The app does not use the Go backend yet, with one exception:
saving a completed fast POSTs to `http://localhost:3000/api/fasts` in
development, or to `EXPO_PUBLIC_API_URL` in a build
([useFastCompletion](features/fasting/hooks/useFastCompletion.md)).
That call cannot succeed today: the endpoint requires a Firebase token the
app does not have, and the path lacks the trailing slash. There is no auth,
sync or API client in the app.

**Swipe to log** (the Workouts tab, `CLAUDE.md` rule 4):

1. [PickNext](features/workouts/components/PickNext.md) ("What's next?")
   lists exercises for a muscle group, ordered by
   [nextOptions](features/workouts/lib/setLogging.md): in today's workout,
   then most recently done, then by name, each with its last numbers.
2. Tapping one calls `startExercise` ([useWorkoutSession](features/workouts/hooks/useWorkoutSession.md))
   and opens [SetLogger](features/workouts/components/SetLogger.md) full
   screen in focus mode. Two [BigNumber](components/ui/BigNumber.md)s start
   from [startingSet](features/workouts/lib/setLogging.md) (this exercise's
   last set); [Stepper](components/ui/Stepper.md)s nudge them.
3. The accent bar at the bottom is [SwipeToConfirm](components/ui/SwipeToConfirm.md):
   drag it up past 40% (or flick) and it fills the screen, then `onLog`
   records the set.
4. The rest screen takes over in the same orange: "Set N logged", a 2:00
   countdown, today's sets, Undo, "Next exercise" (back to step 1) and
   "Set N+1" (the colour lowers back into the bar, numbers kept).
5. "Finish" on PickNext saves the completed sets to history and resets the
   session.

## Keeping these docs current

`CLAUDE.md` rule 2: in the same change as the code, create the doc for a new
file, update the doc of every file you touch, delete the doc of a removed
file, and update this index. Copy [`_TEMPLATE.md`](_TEMPLATE.md). Test docs
say what each suite covers and what it does not. After running the checks,
update [tests/README](tests/README.md). Never copy secrets into docs.

## Index

### Root config

- [.prettierignore.md](.prettierignore.md): what Prettier skips, incl. a temporary block of files to format later.
- [app.json.md](app.json.md): Expo config: dark UI, plugins, typed routes, static web.
- [babel.config.md](babel.config.md): Expo preset and the Reanimated plugin.
- [eslint.config.md](eslint.config.md): Expo flat lint config; `npm run lint` fails on any warning.
- [jest.config.md](jest.config.md): Jest preset, alias, transforms.
- [package.json.md](package.json.md): dependencies and scripts (`export:web`, `serve:web`).
- [tsconfig.json.md](tsconfig.json.md): strict TS, `@/` alias.
- [vercel.json.md](vercel.json.md): Vercel build and cache headers for the PWA.

### `public/`

- [manifest.json.md](public/manifest.json.md): web app manifest and Home Screen icons (PWA).

### `app/`

- [_layout.md](app/_layout.md): providers, fonts, navigation theme, header hidden in focus mode.
- [+html.md](app/+html.md): web export root HTML; PWA meta tags, manifest, touch icon.
- [+not-found.md](app/+not-found.md): unknown-route screen.
- [(tabs)/_layout.md](app/(tabs)/_layout.md): the six tabs, glass tab bar, header and section rail.
- [(tabs)/index.md](app/(tabs)/index.md): Home route (re-exports HomeScreen).
- [(tabs)/habits.md](app/(tabs)/habits.md): Habits placeholder.
- [(tabs)/fasting.md](app/(tabs)/fasting.md): re-exports `FastingScreen`.
- [(tabs)/water.md](app/(tabs)/water.md): re-exports `WaterScreen`.
- [(tabs)/nutrition.md](app/(tabs)/nutrition.md): re-exports `NutritionScreen`.
- [(tabs)/workouts.md](app/(tabs)/workouts.md): re-exports `WorkoutsTab`.

### `components/`

- [ThemedText.md](components/ThemedText.md): `Text` with theme colour and five types.
- [ThemedView.md](components/ThemedView.md): `View` with theme background.

### `components/ui/`

- [ActionButton.md](components/ui/ActionButton.md): a screen's one primary action, 64 pt accent pill.
- [Badge.md](components/ui/Badge.md): pill label; muscle-group and standard variants.
- [BigNumber.md](components/ui/BigNumber.md): huge tappable number (set logger).
- [Button.md](components/ui/Button.md): variants, sizes, press scale.
- [Card.md](components/ui/Card.md): card and its parts.
- [Dialog.md](components/ui/Dialog.md): modal dialog and parts.
- [ConfirmDialog.md](components/ui/ConfirmDialog.md): "Are you sure?" for destructive actions (works on web).
- [IconSymbol.md](components/ui/IconSymbol.md): SF Symbol names mapped to Material Icons (Android, web).
- [IconSymbol.ios.md](components/ui/IconSymbol.ios.md): native SF Symbols (iOS).
- [Input.md](components/ui/Input.md): text field.
- [NumberInput.md](components/ui/NumberInput.md): numeric field with steppers.
- [RadioGroup.md](components/ui/RadioGroup.md): radio buttons via context.
- [ScreenTitle.md](components/ui/ScreenTitle.md): Oswald screen title.
- [ScrollableTabBar.md](components/ui/ScrollableTabBar.md): floating glass tab bar, scrolls to the active tab.
- [SideBarLayout.md](components/ui/SideBarLayout.md): the tabs' frame: header, then content with the rail.
- [AppHeader.md](components/ui/AppHeader.md): the "OneFit" bar (replaces the native header).
- [Stepper.md](components/ui/Stepper.md): minus/plus pill.
- [SwipeToConfirm.md](components/ui/SwipeToConfirm.md): Robinhood-style swipe up to confirm.
- [TabBarBackground.md](components/ui/TabBarBackground.md): template tab background; `useBottomTabOverflow` (0).
- [TabBarBackground.ios.md](components/ui/TabBarBackground.ios.md): blurred variant; real tab bar height.
- [Textarea.md](components/ui/Textarea.md): multi-line field.
- [Toast.md](components/ui/Toast.md): one sliding toast.
- [Toaster.md](components/ui/Toaster.md): toast list (not mounted).
- [VerticalTabBar.md](components/ui/VerticalTabBar.md): picks the tab's sections; drawn by SectionRail.
- [SectionRail.md](components/ui/SectionRail.md): glass icon rail on the left edge; tucks to a grip.
- [GlassPanel.md](components/ui/GlassPanel.md): the blurred liquid-glass background of the bars.

### `lib/`

- [tabBarScroll.md](lib/tabBarScroll.md): scroll offset that centres a tab.
- [railVisibility.md](lib/railVisibility.md): rail open/tucked state and auto-tuck timer.

### `constants/`

- [Colors.md](constants/Colors.md): iron palette, water blues, glass colours and geometry.
- [Fonts.md](constants/Fonts.md): Oswald display font names.

### `contexts/`

- [NavigationContext.md](contexts/NavigationContext.md): mode, sidebar options, focus mode.
- [ThemeContext.md](contexts/ThemeContext.md): theme preference; always dark.

### `hooks/`

- [useAsyncStorage.md](hooks/useAsyncStorage.md): JSON AsyncStorage wrapper.
- [useColorScheme.md](hooks/useColorScheme.md): scheme from ThemeContext (native).
- [useColorScheme.web.md](hooks/useColorScheme.web.md): browser scheme after hydration (web).
- [useThemeColor.md](hooks/useThemeColor.md): one colour token for the scheme.
- [useToast.md](hooks/useToast.md): global toast store.

### `features/workouts/`

- [types.md](features/workouts/types.md): exercise, set, routine, saved workout types.
- [constants.md](features/workouts/constants.md): 22 exercises, 5 starter routines, filter lists.
- [screens/WorkoutsTab.md](features/workouts/screens/WorkoutsTab.md): sidebar switch; owns the session.
- [screens/WorkoutScreen.md](features/workouts/screens/WorkoutScreen.md): swipe-to-log (PickNext ↔ SetLogger), finish.
- [screens/RoutinesScreen.md](features/workouts/screens/RoutinesScreen.md): routines list, category chips, + New.
- [screens/HistoryScreen.md](features/workouts/screens/HistoryScreen.md): totals and saved workouts; empty state.
- [screens/ExercisesScreen.md](features/workouts/screens/ExercisesScreen.md): placeholder.
- [components/PickNext.md](features/workouts/components/PickNext.md): "What's next?" list, search, finish.
- [components/SetLogger.md](features/workouts/components/SetLogger.md): swipe to log, then the rest takeover.
- [components/SetEntryScreen.md](features/workouts/components/SetEntryScreen.md): exercise, last time, big numbers, steppers.
- [components/RestScreen.md](features/workouts/components/RestScreen.md): "Set N logged", rest countdown, next set.
- [components/RoutineCard.md](features/workouts/components/RoutineCard.md): one routine row, ⋯ and start.
- [components/RoutineMenu.md](features/workouts/components/RoutineMenu.md): duplicate / delete (confirmed) dialog.
- [components/WorkoutHistoryCard.md](features/workouts/components/WorkoutHistoryCard.md): one saved workout row.
- [components/HistoryTotals.md](features/workouts/components/HistoryTotals.md): workouts, minutes, volume totals.
- [components/CenteredMessage.md](features/workouts/components/CenteredMessage.md): loading/empty message.
- [components/CreateCustomRoutineModal.md](features/workouts/components/CreateCustomRoutineModal.md): two-step create dialog.
- [components/RoutineDetailsStep.md](features/workouts/components/RoutineDetailsStep.md): step 1, details.
- [components/RoutineExercisesStep.md](features/workouts/components/RoutineExercisesStep.md): step 2, exercises.
- [hooks/useWorkoutSession.md](features/workouts/hooks/useWorkoutSession.md): workout in progress, auto-saved.
- [hooks/useWorkoutHistory.md](features/workouts/hooks/useWorkoutHistory.md): saved workouts and totals.
- [hooks/useCustomRoutines.md](features/workouts/hooks/useCustomRoutines.md): built-in + custom routines.
- [hooks/useWeightUnit.md](features/workouts/hooks/useWeightUnit.md): kg/lbs preference.
- [lib/setLogging.md](features/workouts/lib/setLogging.md): last performance, next options, starting set, nudge, formats.
- [lib/rest.md](features/workouts/lib/rest.md): rest countdown seconds and `m:ss`.
- [lib/session.md](features/workouts/lib/session.md): routine entries, log/undo, count.
- [lib/history.md](features/workouts/lib/history.md): totals, saved workout, stats, compact/summary/day formats.
- [lib/routines.md](features/workouts/lib/routines.md): list, filter, summary, create, duplicate, search.

### `features/fasting/`

- [types.md](features/fasting/types.md): `CompletedFastData`.
- [constants.md](features/fasting/constants.md): schedules and milestones.
- [screens/FastingScreen.md](features/fasting/screens/FastingScreen.md): time left, start/end, Start / End fast.
- [components/FastRing.md](features/fasting/components/FastRing.md): chalk progress ring with one big number.
- [components/FastComplete.md](features/fasting/components/FastComplete.md): accent takeover to save or discard a fast.
- [hooks/useFastingTimer.md](features/fasting/hooks/useFastingTimer.md): running fast, persisted start time.
- [hooks/useFastCompletion.md](features/fasting/hooks/useFastCompletion.md): completion state, POST to the backend.
- [lib/format.md](features/fasting/lib/format.md): time formats and progress.
- [lib/restore.md](features/fasting/lib/restore.md): resume or complete a stored fast at launch.

### `features/home/`

- [screens/HomeScreen.md](features/home/screens/HomeScreen.md): greeting, date, Workout / Nutrition / Water cards.
- [components/HomeCard.md](features/home/components/HomeCard.md): one tracker card (label, status, detail, link or action).
- [components/WorkoutCard.md](features/home/components/WorkoutCard.md): not started + Start, in progress, done.
- [components/WaterCard.md](features/home/components/WaterCard.md): intake of goal, bar, + 250.
- [hooks/useTodayWorkout.md](features/home/hooks/useTodayWorkout.md): reads Workouts' storage on focus and on return to the app.
- [lib/today.md](features/home/lib/today.md): greeting, date line, today's workout state.

### `features/water/`

- [constants.md](features/water/constants.md): defaults and storage keys.
- [screens/WaterScreen.md](features/water/screens/WaterScreen.md): intake, to go, fill, + 250 ml.
- [components/WaterFill.md](features/water/components/WaterFill.md): Reanimated rising water.
- [components/ResetIntake.md](features/water/components/ResetIntake.md): quiet Reset with confirmation.
- [hooks/useHydration.md](features/water/hooks/useHydration.md): intake, local-day rollover, history.
- [lib/hydration.md](features/water/lib/hydration.md): local day key and migration, rollover, fill fraction, history.
- [lib/hydrationStore.md](features/water/lib/hydrationStore.md): the one shared copy of today's water; loads and saves it.

### `features/nutrition/`

- [screens/NutritionScreen.md](features/nutrition/screens/NutritionScreen.md): placeholder.

### `__tests__/`

- [setup.md](__tests__/setup.md): global mocks (AsyncStorage, Reanimated, a minimal `react-native`).
- [lib/tabBarScroll.test.md](__tests__/lib/tabBarScroll.test.md): tab bar centring maths.
- [lib/railVisibility.test.md](__tests__/lib/railVisibility.test.md): rail opens, tucks, auto-tucks.
- [features/workouts/lib/setLogging.test.md](__tests__/features/workouts/lib/setLogging.test.md): swipe-to-log logic.
- [features/workouts/lib/rest.test.md](__tests__/features/workouts/lib/rest.test.md): rest countdown.
- [features/workouts/lib/session.test.md](__tests__/features/workouts/lib/session.test.md): session helpers.
- [features/workouts/lib/history.test.md](__tests__/features/workouts/lib/history.test.md): history helpers.
- [features/workouts/lib/routines.test.md](__tests__/features/workouts/lib/routines.test.md): routine helpers.
- [features/fasting/lib/format.test.md](__tests__/features/fasting/lib/format.test.md): fasting formats.
- [features/fasting/lib/restore.test.md](__tests__/features/fasting/lib/restore.test.md): restoring a stored fast.
- [features/fasting/hooks/useFastingTimer.test.md](__tests__/features/fasting/hooks/useFastingTimer.test.md): timer hook.
- [features/fasting/hooks/useFastCompletion.test.md](__tests__/features/fasting/hooks/useFastCompletion.test.md): completion hook, mocked fetch.
- [features/water/lib/hydration.test.md](__tests__/features/water/lib/hydration.test.md): hydration helpers.
- [features/water/hooks/useHydration.test.md](__tests__/features/water/hooks/useHydration.test.md): water hook, rollover past midnight, copies in step.
- [features/home/hooks/useTodayWorkout.test.md](__tests__/features/home/hooks/useTodayWorkout.test.md): Home starts the new day on return to the app.
- [features/home/lib/today.test.md](__tests__/features/home/lib/today.test.md): greeting, date line, today's workout.

### Other

- [tests/README.md](tests/README.md): how to run, last results, coverage gaps.
- [_TEMPLATE.md](_TEMPLATE.md): the doc template.
