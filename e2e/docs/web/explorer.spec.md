# `web/explorer.spec.ts`

## Purpose

E2E for the Muscle Explorer (`web/`) against the real Go API.

## Public API

`describe('Muscle Explorer')`, run at desktop and phone sizes:

- **loads the muscles from the API and opens Chest**: `GET /api/anatomy/muscles`
  succeeds; the roster has 18 muscles; Chest's detail shows.
- **search narrows the roster and picking a muscle shows its detail**: "ham"
  leaves one muscle; clicking it fetches `/api/anatomy/muscles/hamstrings`.
- **strength and flexibility sections list moves with tutorial links**.
- **units switch to imperial and are remembered** across a reload
  (`localStorage`).
- **the 3D viewer loads without page errors**: "Loading 3D viewer…" goes away,
  a canvas shows, no uncaught errors.
- **without WebGL2 the 2D body map is used and is clickable**: `getContext('webgl2')`
  is made to return `null`; clicking Abs on the map selects it.

Not covered: picking muscles on the 3D figure (canvas hit-testing), pose mode,
body sliders reshaping the figure, themes and looks, leader line placement,
visual regressions.

## How it works

Uses roles and names from the page (roster `navigation "Muscles"`, detail
`radio`s, the map's `group "Body diagram, front view"`), no test ids.

## Depends on

[playwright.web.config](../playwright.web.config.md) (API + `vite preview`).

## Used by

`npm run test:web`, CI `e2e-web`.

## Tests

It is the test.

## Gotchas / TODO

The 18-muscle count comes from `backend/data/muscles.json`; update it when
muscles are added. 3D tests are slow under software WebGL (10–30 s).
