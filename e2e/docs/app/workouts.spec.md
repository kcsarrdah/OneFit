# `app/workouts.spec.ts`

## Purpose

E2E for the core of the app: logging sets with the Robinhood-style swipe.

## Public API

`describe('Workouts: swipe to log')`, each test opening Bench Press from
"What's next?":

- **a short drag springs back without logging**: a 120 px drag leaves Set 1
  and the bar in place.
- **logs sets with the swipe, then the workout lands in History**: More reps
  (9); swipe → "Set 1 logged" with the rest timer; Set 2 → swipe → "Set 2
  logged"; Next exercise shows "2 sets this workout"; Finish; History lists
  one workout.
- **undo removes the set just logged**: swipe, Undo, back to Set 1.

Not covered: flick-to-confirm, the rest countdown finishing, weight steppers
and units, routines, exercise search and muscle-group filters, deleting a
workout, the screen-reader "activate" action.

## How it works

Swipes are real mouse drags ([support/app](../support/app.md) `swipeUp`).

## Depends on

[support/app](../support/app.md); `features/workouts` and
`components/ui/SwipeToConfirm` in the app.

## Used by

`npm run test:app`, CI `e2e-app`.

## Tests

It is the test.

## Gotchas / TODO

"Set 1" text matches use `exact: true`, because "Set 1 logged" also exists.
