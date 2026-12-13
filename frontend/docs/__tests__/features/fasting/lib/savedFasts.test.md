# `__tests__/features/fasting/lib/savedFasts.test.ts`

## Purpose

Unit tests for [savedFasts](../../../../features/fasting/lib/savedFasts.md)
with the AsyncStorage mock. 3 tests in `describe('saveFastToDevice')`.

## Public API

| Test | Covers |
|---|---|
| keeps earlier fasts, newest first | A second fast goes in front of the first |
| saves the same fast once, with its latest note | Same start time replaces the stored fast |
| fails and leaves the stored value alone when it cannot be read | Invalid JSON rejects and is not overwritten |

## How it works

Storage is cleared before each test; the tests read `fasting_history` back.

## Depends on

[setup](../../../setup.md) (the AsyncStorage mock).

## Used by

`npx jest`.

## Tests

This is a test file.

## Gotchas / TODO

A failed write is covered in
[useFastCompletion.test](../hooks/useFastCompletion.test.md).
