# `tsconfig.json`

## Purpose

Type-checks the specs, helpers and configs (`npm run typecheck`); Playwright
itself strips types without checking them.

## Public API

`strict`, `noEmit`, ES2022 + `Bundler` resolution, Node types. Includes every
`.ts` file; excludes `node_modules`, `.tmp`, `test-results`, `playwright-report`.

## How it works

Standalone: it does not extend `frontend/` or `web/` configs, so the e2e
package never pulls in app code.

## Depends on

`typescript`, `@types/node`.

## Used by

`npm run typecheck`, the `e2e-types` CI job.

## Tests

none.

## Gotchas / TODO

none.
