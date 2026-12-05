# Web tests

## How to run

```bash
cd web
npm test              # vitest run (all suites once)
npm run test:watch    # watch mode
npx vitest run src/features/body-3d/profile.test.ts   # one file
npm run lint          # oxlint, fails on any warning
npm run format:check  # prettier
npm run build         # tsc -b type-check + production build
```

Vitest runs in `jsdom` with [`src/test/setup.ts`](../src/test/setup.md)
(jest-dom matchers, cleanup, and `getContext()` returning `null`, i.e. no
WebGL). The default include pattern also picks up `scripts/lib/*.test.mjs`.
Two suites read files outside `src/`: `backend/data/muscles.json` and
`public/models/body.glb`, so run them from a full checkout.

## Last run

2026-12-04, on branch `refactor/web-cleanup`:

| | Result |
|---|---|
| `npm test` | **15 files, 112 tests, all passed** |
| `npm run lint` | no findings |
| `npm run format:check` | all files formatted |
| `npx tsc -b` | no errors |
| `npm run build` | OK; `index` chunk 292 kB (92 kB gzip), lazy `BodyViewer` chunk 1,250 kB (341 kB gzip), CSS 39 kB |
| e2e `npm run test:web` | 12 passed (desktop 1440×900 and phone 375×812) |

## Suites

| Suite | Tests | Covers | Notably not covered |
|---|---|---|---|
| [App.test](../src/App.test.md) | 6 | Default muscle, tabs, equipment filter, tutorial links, roster turning the figure, 2D fallback, theme switch + persistence, credits, API error | Anything 3D; pose mode; Look picker; per-muscle error/retry |
| [BodyMap.test](../src/features/body-map/BodyMap.test.md) | 4 | Click on either half, one accessible button per muscle, keyboard select, 2D figures match backend views | Hover/focus callbacks |
| [BodyProfilePanel.test](../src/features/profile/BodyProfilePanel.test.md) | 5 | Sliders update values/BMI/category, body fat bands and composition, fat map growth and layer switch, units, reset | Slider CSS variables, FFMI text |
| [profile.test](../src/features/body-3d/profile.test.md) | 15 | BMI, `bodyShape`, `clampProfile`, composition/FFMI, bands, fat stores, site thickness, formatting | Agreement of `FAT_SITES` with the baked fat weights |
| [figureMotion.test](../src/features/body-3d/figureMotion.test.md) | 11 | Frame-rate independent easing, intro reveal height, selection sweep, fat layer shader targets | That BodyModel feeds them to the right uniforms |
| [modelNodes.test](../src/features/body-3d/modelNodes.test.md) | 10 | Node-name parser; the committed GLB: skins, node names, head, fat nodes and areas, muscle coverage vs backend | Geometry and custom attributes |
| [pose.test](../src/features/body-3d/pose.test.md) | 8 | Presets within limits, arm mirroring, squat directions, rest identity, joint limits and mirroring, quaternion clamp, drag joint lookup | The drag interaction |
| [camera.test](../src/features/body-3d/camera.test.md) | 15 | Azimuth wrapping, side detection, shortest turn, side for a muscle, focus height, idle sway curve | The sway hook itself |
| [leader.test](../src/features/body-3d/leader.test.md) | 8 | Leader geometry left/right, header entry, null cases, SVG formatting, NDC to page pixels | Occlusion |
| [themes.test](../src/theme/themes.test.md) | 3 | Hex colours, id validation, daily motivation | Inherited-key ids (a real bug), CSS/TS colour agreement |
| [useStoredState.test](../src/hooks/useStoredState.test.md) | 3 | Persist/restore, invalid values, storage throwing | Invalid JSON, key changes |
| [rig.test](../scripts/lib/rig.test.md) | 7 | `boneJoint`, `vertexWeights` (sum, elbow split, side, torso), rigid skinning | `computeJoints`, `auto` hint |
| [fatLayer.test](../scripts/lib/fatLayer.test.md) | 8 | Landmarks, fat distribution by region, byte baking, fat areas | `envelope`; agreement with `FAT_SITES` |
| [meshing.test](../scripts/lib/meshing.test.md) | 7 | Signed volume, normals, dilation, distance transform, surface nets sphere, largest component, Taubin volume | `blur` alone |
| [muscleGroups.test](../scripts/lib/muscleGroups.test.md) | 2 | `MUSCLE_GROUPS` ids agree with the backend | That the GLB was rebuilt |

## Gaps

- **No 3D rendering tests.** `BodyViewer`, `BodyModel` and the modules split
  out of them (`figure`, `jointDrag`, `useFatLayer`, `useJointHandles`,
  `useLeaderLine`, `useIdleSway`, `CameraRig`, overlays), `bodyMaterials`,
  `picking` and `Platform` need WebGL; jsdom has none. Their pure helpers are
  tested. Playwright e2e ([e2e/docs](../../../e2e/docs/README.md),
  `cd e2e && npm run test:web`) checks that the 3D viewer mounts without errors
  and that the 2D fallback works, but not picking or rendering output.
- **Build pipeline.** `build-body-model.mjs`, `synthesize.mjs`, `ao.mjs` and
  `fatLayer.mjs`'s `envelope` have no unit tests (they need the data pack); the
  fat weights, the meshing routines and the muscle mapping are tested, and the
  committed output is checked by `modelNodes.test`.
- `MuscleRoster` search, `api/anatomy.ts` error parsing and `queries.ts` are
  only exercised through `App.test`.
