# `__tests__/features/fasting/hooks/useFastCompletion.test.ts`

## Purpose

Hook tests for [useFastCompletion](../../../../features/fasting/hooks/useFastCompletion.md)
with the AsyncStorage mock and a mocked `useToast`. 9 tests in
`describe('useFastCompletion')`.

## Public API

| Test | Covers |
|---|---|
| should initialize with correct default state | Closed, no fast, empty notes, not loading |
| should open modal with fast data | `openModal` |
| should close modal and clear state | `closeModal` |
| should update notes correctly | `setNotes` |
| should save the fast on the device and close | The fast and its note are stored; modal closes |
| should keep the fast on screen when storage fails, so it can be saved again | Rejected write: modal stays open with the fast; a second save stores it once |
| should do nothing if no completed fast | Nothing is stored without a fast |
| should discard fast and close modal | `discardFast` closes it and stores nothing |
| should show loading state while saving | `isLoading` true while the write is pending |

## How it works

Storage is cleared before each test and read back from `fasting_history`.
`@/hooks/useToast` is mocked to `{ toast: jest.fn() }`. The storage error test
silences the hook's `console.error`.

## Depends on

`@testing-library/react-native`, [setup](../../../setup.md).

## Used by

`npx jest`.

## Tests

This is a test file.

## Gotchas / TODO

Toast content is not asserted (the mock `toast` is a new `jest.fn` per render).
