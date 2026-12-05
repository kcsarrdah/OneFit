# `vercel.json`

## Purpose

Tells Vercel how to build and serve the app's web export, so
`cd frontend && npx vercel --prod` deploys the PWA. Steps in
[DEPLOYMENT.md](../../docs/DEPLOYMENT.md).

## Public API

| Key | Value | Why |
|---|---|---|
| `framework` | `null` | Plain static output; no framework preset |
| `installCommand` | `npm ci` | Uses `package-lock.json` |
| `buildCommand` | `npm run export:web` | `expo export --platform web` → `dist/` |
| `outputDirectory` | `dist` | Where Expo writes the export |
| `cleanUrls` | `true` | `/water` serves `water.html` (static output writes one HTML file per route) |
| `headers` | `_expo/static/*` immutable for a year; everything else `max-age=0, must-revalidate` | Bundles have hashed names; HTML and the manifest must update on the next open, so a deploy reaches the phone straight away |

## How it works

The Vercel project's root directory is `frontend/` (the CLI uses the folder
you run it from). Vercel installs, runs the export and serves `dist/` from
its CDN. No serverless functions.

## Depends on

[package.json](package.json.md) script `export:web`.

## Used by

Vercel only.

## Tests

None. `npm run export:web && npm run serve:web` reproduces the build locally
(but `expo serve` only serves `/`; open the app from the root).

## Gotchas / TODO

- Hobby plan is for non-commercial use.
- After the first deploy, check a font and an icon load: assets are served
  from `/assets/node_modules/...` paths.
