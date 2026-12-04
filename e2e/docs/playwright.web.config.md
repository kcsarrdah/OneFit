# `playwright.web.config.ts`

## Purpose

Playwright config for the Muscle Explorer e2e suite (`web/`), run against a
production build of `web/` talking to the real Go API.

## Public API

Default export `defineConfig({...})`:

| Option | Value | Why |
|---|---|---|
| `testDir` | `./web` | |
| `timeout` / `expect.timeout` | 90 s / 15 s | The 3D viewer renders in software (SwiftShader) on CI runners |
| `projects` | `web-desktop` (1440×900), `web-phone` (375×812) | CLAUDE.md: check the web at desktop and phone sizes |
| `webServer[0]` | builds `backend/` to `.tmp/api/onefit-api` and runs it there with `PORT=3099 GIN_MODE=release`; ready on `/health` | |
| `webServer[1]` | `npm run build && npx vite preview --port 4199 --strictPort` in `../web`, with `VITE_API_TARGET=http://localhost:3099` | `vite preview` reuses `server.proxy`, so `/api` reaches the API on one origin |

Env: `E2E_SKIP_BUILD=1` skips `npm run build` (the API is always rebuilt);
`E2E_API_PORT`, `E2E_WEB_PORT` change ports; `CI` as in the app config
(report in `playwright-report/web`).

## How it works

The API is run from `.tmp/api/`, so its SQLite file is created there and the
repo's `backend/onefit.db` is never touched. `GIN_MODE=release` skips the dev
test user. Firebase fails to initialise without a key, which the API logs and
ignores; the anatomy routes are public and read embedded JSON.

## Depends on

`@playwright/test`, Go (for the API), `vite` from `web/node_modules`.

## Used by

`npm run test:web`, the `e2e-web` CI job.

## Tests

none (it configures them).

## Gotchas / TODO

The API's `log.Fatalf` on bad anatomy JSON would show up as a webServer
timeout, not a test failure; check the job log.
