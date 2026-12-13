# `features/fasting/hooks/useFastCompletion.ts`

## Purpose

The "Fast complete" dialog's state: open it with a finished fast, add notes,
then save it on the device or discard it, with a toast either way.

## Public API

`useFastCompletion()` returns:

| Field | Type |
|---|---|
| `showModal` | `boolean` |
| `completedFast` | `CompletedFastData \| null` |
| `notes`, `setNotes` | `string`, setter |
| `isLoading` | `boolean` (saving) |
| `openModal(fast)` | clears notes, shows the dialog |
| `closeModal()` | hides and clears everything |
| `saveFast()` | stores the fast with its notes, see below |
| `discardFast()` | toast "Fast Discarded", close |

## How it works

`saveFast` hands the fast and its notes to
[saveFastToDevice](../lib/savedFasts.md). Once it is stored: toast "Fast
Saved!" with [formatFastLength](../lib/format.md), close. If storing fails:
destructive toast "Save Failed", and the dialog stays open with the fast, so
Save can be pressed again.

Nothing is sent to the Go backend. It has `POST /api/fasts/`, which needs
accounts the app does not have yet.

## Depends on

[useToast](../../../hooks/useToast.md), [format](../lib/format.md), [savedFasts](../lib/savedFasts.md), [types](../types.md).

## Used by

[FastingScreen](../screens/FastingScreen.md).

## Tests

[useFastCompletion.test](../../../__tests__/features/fasting/hooks/useFastCompletion.test.md).

## Gotchas / TODO

- The toasts are invisible because no [Toaster](../../../components/ui/Toaster.md)
  is mounted. A successful save shows only as the dialog closing; a failed one
  shows no message, the dialog just stays.
- A finished fast lives only in memory until it is saved. If the app is closed
  while the dialog is open, the fast is lost.
