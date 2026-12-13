# `features/fasting/types.ts`

## Purpose

Fasting types.

## Public API

`CompletedFastData { startTime: number; endTime: number; actualDurationSeconds: number; goalDurationSeconds: number }`:
a fast that has just been stopped, awaiting save or discard. Times are epoch
milliseconds.

`SavedFast extends CompletedFastData { notes: string }`: a finished fast as it
is kept on the device. `notes` is empty when there are none.

## How it works

`SavedFast` matches the body of the backend's `POST /api/fasts/`, see
`backend/docs/API.md`.

## Depends on

nothing.

## Used by

[useFastingTimer](hooks/useFastingTimer.md), [useFastCompletion](hooks/useFastCompletion.md),
[savedFasts](lib/savedFasts.md), [FastComplete](components/FastComplete.md).

## Tests

Type-checked.

## Gotchas / TODO

none.
