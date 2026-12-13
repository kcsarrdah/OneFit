# `features/fasting/lib/savedFasts.ts`

## Purpose

Finished fasts kept on the device, newest first.

## Public API

| Export | Signature | Does |
|---|---|---|
| `saveFastToDevice` | `(fast: SavedFast) => Promise<void>` | Adds the fast to the stored list |

## How it works

- The list is JSON in AsyncStorage under `fasting_history`
  ([SavedFast](../types.md)`[]`).
- A fast is known by its start time. Saving the same one again replaces it,
  so a retry or a double tap can't store it twice.
- It rejects when the list can't be read, parsed or written. An unreadable
  list is left alone, never replaced by a new one.

It calls AsyncStorage directly because
[useAsyncStorage](../../../hooks/useAsyncStorage.md) swallows write errors, and
the caller must know that a save failed.

## Depends on

[types](../types.md), `@react-native-async-storage/async-storage`.

## Used by

[useFastCompletion](../hooks/useFastCompletion.md).

## Tests

[savedFasts.test](../../../__tests__/features/fasting/lib/savedFasts.test.md).

## Gotchas / TODO

Nothing in the app reads the list yet: there is no fasting history screen.
