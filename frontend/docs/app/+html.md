# `app/+html.tsx`

## Purpose

The root HTML document for the web export (`web.output: "static"` in
`app.json`). It adds the tags iOS Safari needs to install OneFit to the Home
Screen as a standalone web app (PWA). See [DEPLOYMENT.md](../../../docs/DEPLOYMENT.md).

## Public API

Default export `Root({ children })`: expo-router wraps every exported page in it.
Not a route.

## How it works

- Runs in Node at export time only (`npm run export:web`), never in the
  browser or on native. Browser globals are not available here.
- Starts from expo-router's default HTML (charset, viewport,
  `ScrollViewStyleReset`) and adds:
  - `viewport-fit=cover`, so `env(safe-area-inset-*)` reports the notch and
    home indicator and `react-native-safe-area-context` gets real insets in
    standalone mode;
  - `theme-color` and `apple-mobile-web-app-status-bar-style:
    black-translucent` (content runs under the status bar, as on native);
  - `apple-mobile-web-app-capable` / `mobile-web-app-capable` and
    `apple-mobile-web-app-title` ("OneFit", the Home Screen label);
  - `<link rel="manifest" href="/manifest.json">` and
    `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`, both served
    from [`public/`](../public/manifest.json.md);
  - the iron background on `html` and `body`, so there is no white flash
    before React mounts.

## Depends on

`expo-router/html` (`ScrollViewStyleReset`), [Colors](../constants/Colors.md)
(`Colors.dark.background`).

## Used by

expo-router's static renderer (every page in `dist/`).

## Tests

None directly. The app e2e (`e2e/app/*.spec.ts`) runs against the export that
uses it.

## Gotchas / TODO

- Changes only show after a new export; `expo start --web` also uses it.
- The production export logs React error #419 (a Suspense boundary falls back
  to client rendering) in the console; the app works. Not caused by this file.
