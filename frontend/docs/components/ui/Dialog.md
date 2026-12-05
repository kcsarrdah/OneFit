# `components/ui/Dialog.tsx`

## Purpose

A centred modal dialog with a dimmed backdrop, and its layout parts.

## Public API

| Export | Props | Notes |
|---|---|---|
| `Dialog` | `visible`, `onDismiss`, `children`, `animationType?` | Transparent `Modal`; backdrop tap and Android back call `onDismiss` |
| `DialogContent` | `children`, `style?` | Padding 20, `background` + `border` |
| `DialogHeader` | `children`, `style?` | margin-bottom 16 |
| `DialogFooter` | `children`, `style?` | right-aligned row, gap 8 |
| `DialogTitle` | `children`, `style?` | 18 / 600, `text` |
| `DialogDescription` | `children`, `style?` | 14, `tabIconDefault` |

## How it works

The card is 90% wide (max 500), max 80% of the window height. Reanimated:
backdrop opacity 0 to 1 in 200 ms and card scale 0.9 to 1 (spring) when
`visible` turns on. The inner `TouchableWithoutFeedback` stops taps on the
card from dismissing.

## Depends on

`react-native-reanimated`, [useThemeColor](../../hooks/useThemeColor.md).

## Used by

[ConfirmDialog](ConfirmDialog.md), [RoutineMenu](../../features/workouts/components/RoutineMenu.md), [CreateCustomRoutineModal](../../features/workouts/components/CreateCustomRoutineModal.md).

## Tests

none.

## Gotchas / TODO

- `animationType` is accepted and ignored (`Modal` always uses `none`).
- The close animation never shows: `Modal visible={false}` unmounts at once.
- Content, header and footer take `StyleProp<ViewStyle>`; title and
  description take `StyleProp<TextStyle>`.
- `SCREEN_HEIGHT` is read once at import; rotation or web resizes do not
  update it.
