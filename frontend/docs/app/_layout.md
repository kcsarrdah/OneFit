# `app/_layout.tsx`

## Purpose

The root layout: providers, fonts and the navigation theme.

## Public API

Default export `RootLayout` (expo-router root layout). No props.

## How it works

Tree, outside in:

```
GestureHandlerRootView (flex 1)
  ThemeProvider (contexts/ThemeContext, dark only)
    RootLayoutContent: waits for fonts, renders null until loaded
      NavigationProvider (contexts/NavigationContext)
        @react-navigation ThemeProvider (ironNavigationTheme)
          AppStack: <Stack> with "(tabs)" and "+not-found"
          StatusBar style="light"
```

- Fonts: `SpaceMono` (template asset), `Oswald_600SemiBold`, `Oswald_700Bold`
  (see [Fonts](../constants/Fonts.md)).
- `ironNavigationTheme` is React Navigation's `DarkTheme` with `primary`,
  `background`, `card`, `text`, `border` from `Colors.dark`.
- `AppStack` shows the `(tabs)` screen with `headerShown: false`: the tabs
  draw their own [AppHeader](../components/ui/AppHeader.md) (via
  [SideBarLayout](../components/ui/SideBarLayout.md)), which steps aside in
  focus mode. Toggling the native header instead left the content at its old
  height on iOS.
- `import 'react-native-reanimated'` initialises Reanimated early.

## Depends on

[ThemeContext](../contexts/ThemeContext.md), [NavigationContext](../contexts/NavigationContext.md),
[Colors](../constants/Colors.md), `expo-font`, `expo-router`, `@expo-google-fonts/oswald`,
`react-native-gesture-handler`.

## Used by

expo-router (root of every route).

## Tests

none.

## Gotchas / TODO

- No `<Toaster />` is mounted, so `toast()` calls (fasting save/discard) never
  show; see [useToast](../hooks/useToast.md).
- `SplashScreen.preventAutoHideAsync` is not used; the app renders nothing
  until fonts load.
- `SpaceMono` is still loaded but no screen uses it now that Explore is gone.
