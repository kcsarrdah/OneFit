# `src/features/body-3d/figure.ts`

## Purpose

Three.js helpers for the loaded figure: sort the GLB scene into roles once,
find the joint a vertex belongs to, and find where on a muscle the leader line
should start. Split out of [BodyModel](BodyModel.md).

## Public API

| Export | Meaning |
|---|---|
| `interface Figure` | `meshes` (pickable), `muscles` (id → meshes, both sides), `bones`, `context`, `head`, `fat`, `fatAreas` ([FatAreas](figureMotion.md)), `joints` (name → `Bone`, plus `root`), `restAnkleY` |
| `collectFigure(scene): Figure` | Classifies the scene (below) |
| `dominantJoint(mesh, vertex): string` | Joint name (without `joint-`) with the largest of the vertex's 4 skin weights; `'root'` if none |
| `boxOf(meshes, picker): Box3 \| null` | Union of the posed world boxes of the meshes |
| `findAnchor(muscleId, meshes, view, picker): SurfaceAnchor \| null` | A visible surface point for the leader line |

## How it works

**`collectFigure`** traverses the scene once: `joint-*` bones go into `joints`;
every `SkinnedMesh` gets `frustumCulled = false` (bounds are rest-pose, posed
limbs must not be culled) and `userData.node = parseNodeName(name)`
([modelNodes](modelNodes.md)). Fat meshes get a no-op `raycast` (clicks pass
through to the muscles) and their extras (`weightedArea`, `visceralArea`,
`weightMax`) are summed into `fatAreas`. Everything else is pickable and sorted
into `bones`, `context`, `head` and `muscles`. It then updates world matrices
and stores the rest-pose left ankle height for foot planting.

**`findAnchor`** casts a ray toward the posed bounding-box centre of each of
the muscle's meshes from the viewing side, trying first the side nearer the
info panel (body's left from the front, its right from the back), and returns
the first hit as a `SurfaceAnchor`.

## Depends on

three, [camera](camera.md) (`VIEW_AZIMUTH`), [modelNodes](modelNodes.md),
[picking](picking.md), [figureMotion](figureMotion.md) (type), [pose](pose.md) (type).

## Used by

[BodyModel](BodyModel.md), [jointDrag](jointDrag.md) (`dominantJoint`),
[useFatLayer](useFatLayer.md) and [useJointHandles](useJointHandles.md) (type).

## Tests

none directly (needs the GLB and skinned meshes).
[modelNodes.test](modelNodes.test.md) checks the node names it relies on.

## Gotchas / TODO

- `fatAreas.weightMax` takes the last fat mesh's value instead of a max; it is
  `4` on every node today.
- `joints.get('ankle-l')!` is non-null asserted: a model without that joint
  throws while building the figure.
- The module-level `Raycaster` in `findAnchor` is shared by every viewer.
