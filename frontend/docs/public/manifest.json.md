# `public/` (`manifest.json` and icons)

## Purpose

Static files copied as-is into `dist/` by `expo export --platform web`, so the
web build can be installed as a PWA ("Add to Home Screen").

## Public API

| File | Served at | What |
|---|---|---|
| `manifest.json` | `/manifest.json` | Web app manifest: name and short name "OneFit", `display: standalone`, portrait, `start_url` and `scope` `/`, background and theme `#0b0908` |
| `apple-touch-icon.png` | `/apple-touch-icon.png` | 180×180 Home Screen icon for iOS |
| `icon-192.png`, `icon-512.png` | `/icon-192.png`, `/icon-512.png` | Manifest icons (Android/Chrome install, splash) |

## How it works

[`app/+html.tsx`](../app/+html.md) links the manifest and the touch icon.
iOS uses the touch icon and the `apple-mobile-web-app-*` meta tags more than
the manifest; Chrome/Android use the manifest.

The icons are a stand-in mark: orange (`#ff6a1f`) "1F" in Oswald Bold on the
iron background, generated with Pillow from
`@expo-google-fonts/oswald/700Bold`. `assets/images/icon.png` (the native
icon) is still the Expo template grid.

## Depends on

Nothing at runtime.

## Used by

The web export, Vercel ([vercel.json](../vercel.json.md)).

## Tests

None. Checked by hand: `/manifest.json` and `/apple-touch-icon.png` return
200 from the export.

## Gotchas / TODO

- The icon is not on the OneFit Design canvas yet; replace it when a real
  app icon is designed (and update `assets/images/icon.png` to match).
- No service worker: the app needs the network on first open, then the
  browser cache. Data does not need the network (it is in localStorage).
