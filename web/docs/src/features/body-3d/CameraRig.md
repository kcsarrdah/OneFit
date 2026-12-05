# `src/features/body-3d/CameraRig.tsx`

## Purpose

Studio lighting that turns with the camera. Split out of
[BodyViewer](BodyViewer.md).

## Public API

`CameraRig()`: no props; must render inside the R3F canvas.

## How it works

A group with one ambient light (0.3) and five directional lights: a warm key
from the front right, a warm fill, a cool cyan rim from behind left, a blue rim
from behind right and a warm under-light. Each frame the group's Y rotation is
set to the camera's azimuth (`atan2(x, z)`), so whichever side you orbit to
gets the key light and the rim.

## Depends on

`@react-three/fiber`, three (type).

## Used by

[BodyViewer](BodyViewer.md).

## Tests

none.

## Gotchas / TODO

- Light colours are fixed, not themed.
