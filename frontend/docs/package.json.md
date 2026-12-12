# `package.json`

## Purpose

npm manifest for the Expo app: entry point (`expo-router/entry`),
dependencies (Expo SDK 53, React Native 0.79, React 19) and scripts.

## Public API

Scripts:

| Script | Runs | What |
|---|---|---|
| `start` | `expo start` | Metro dev server (Expo Go / dev build) |
| `android`, `ios`, `web` | `expo start --<platform>` | Dev server and open a platform |
| `export:web` | `expo export --platform web` | Static web build in `dist/` (used by Vercel, CI and the e2e) |
| `serve:web` | `expo serve --port 8099` | Serve `dist/` locally (launch config `app-export`) |
| `lint` | `eslint … --max-warnings 0` | ESLint; any warning fails |
| `format`, `format:check` | `prettier --write .`, `prettier --check .` | Format, or check formatting (CI) |
| `test`, `test:watch`, `test:coverage` | `jest` | Unit tests |

## How it works

Dependency versions follow Expo SDK 53 (`npx expo install --check`).

## Depends on

`package-lock.json`.

## Used by

npm, Expo CLI, CI (`.github/workflows/ci.yml`), Vercel ([vercel.json](vercel.json.md)).

## Tests

None.

## Gotchas / TODO

none.
