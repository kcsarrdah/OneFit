# `app/water.spec.ts`

## Purpose

E2E for logging water in the Expo app.

## Public API

`describe('Water')`, each test starting on the Water tab:

- **logs 250 ml per tap and counts down to the goal**: 0 → 500 ml after two
  taps; "2,000 ml to go" → "1,500 ml to go of 2,000".
- **keeps today's intake across a reload**: 250 ml is still there after
  opening the app again (AsyncStorage on `localStorage`).
- **reset asks first, and Cancel keeps the intake**: the confirm dialog;
  Cancel keeps 250 ml, Reset sets 0.

Not covered: reaching the goal ("Goal reached"), the `WaterFill` animation,
day rollover, a custom goal or log amount.

## How it works

Reads the intake through its accessibility label (`"<n> millilitres today"`),
not the formatted text, so it does not depend on the number's styling.

## Depends on

[support/app](../support/app.md); `features/water` in the app.

## Used by

`npm run test:app`, CI `e2e-app`.

## Tests

It is the test.

## Gotchas / TODO

Each test gets a fresh browser context, so storage starts empty.
