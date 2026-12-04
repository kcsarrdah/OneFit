# `playwright.app.config.ts`

## Purpose

Playwright config for the Expo app's e2e suite (`app/`), run against the
static web export of `frontend/`.

## Public API

Default export `defineConfig({...})`:

| Option | Value | Why |
|---|---|---|
| `testDir` | `./app` | |
| `use.viewport` | 375×812 | The phone size CLAUDE.md asks UI to be checked at |
| `use.baseURL` | `http://localhost:${E2E_APP_PORT ?? 8099}` | |
| `use.trace` / `screenshot` | kept on failure | Uploaded as a CI artifact |
| `retries` | 1 on CI, 0 locally | |
| `webServer.command` | `npx expo export -p web && npx expo serve --port 8099`, in `../frontend` | The export skips Metro's dev server, so runs are fast and match a production build |
| `projects` | `app-chromium` | |

Env: `E2E_SKIP_BUILD=1` skips the export (CI exports in its own step);
`E2E_APP_PORT` changes the port; `CI` turns on `forbidOnly`, retries, the
HTML report (`playwright-report/app`) and stops reusing a running server.

## How it works

`app.json` sets `web.output: "static"`, so the export writes one HTML file per
route, but `expo serve` only answers `/` for them; specs therefore open `/`
and navigate with the tab bar (see [support/app](support/app.md)).

## Depends on

`@playwright/test`; `expo` from `frontend/node_modules` (run `npm ci` there first).

## Used by

`npm run test:app`, the `e2e-app` CI job.

## Tests

none (it configures them).

## Gotchas / TODO

`expo serve` 404s on deep links such as `/water`; navigate from `/`. Port 8099
avoids the app-web dev server on 8081.
