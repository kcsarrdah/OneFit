# `eslint.config.js`

## Purpose

ESLint flat config: Expo's recommended rules, ignoring `dist/`.

## Public API

`defineConfig([expoConfig, { ignores: ['dist/*'] }])`.

## How it works

`eslint-config-expo/flat` brings React, React Hooks (`exhaustive-deps`),
TypeScript (`no-unused-vars`, `array-type`, `no-redeclare`) and import rules.
Expo's rules report warnings, not errors; `npm run lint` passes
`--max-warnings 0`, so any warning fails it (and CI).

## Depends on

`eslint` 9, `eslint-config-expo`.

## Used by

`npm run lint` (`eslint app components hooks constants contexts features lib
--max-warnings 0`), run by the App job in `.github/workflows/ci.yml`.
Formatting is Prettier's job, not ESLint's: `npm run format:check`, with the
repo-root `.prettierrc` and [`.prettierignore`](.prettierignore.md).

## Tests

none.

## Gotchas / TODO

none: the last run reported 0 warnings, 0 errors.
