# `src/hooks/useOnScreen.ts`

## Purpose

Tells a component whether its element is in the viewport, so the 3D stage can
pause rendering while scrolled away.

## Public API

`useOnScreen(ref: RefObject<HTMLElement | null>): boolean`.

## How it works

One `IntersectionObserver` on the element, disconnected on unmount. Starts
`true`, and stays `true` where `IntersectionObserver` is missing (jsdom), so
callers never pause by mistake.

## Depends on

React.

## Used by

[BodyViewer](../features/body-3d/BodyViewer.md) (`frameloop="never"` while off screen).

## Tests

none.

## Gotchas / TODO

- The ref is read once per mount; swapping the element under the same ref is
  not observed.
