# `src/api/queries.ts`

## Purpose

TanStack Query options and hooks for the anatomy content.

## Public API

- `useMuscles()`: the muscle list, query key `['anatomy', 'muscles']`.
- `useMuscle(id: string | null)`: one muscle, key `['anatomy', 'muscles', id]`;
  disabled while `id === null`.

The `queryOptions` behind them (`musclesQuery`, `muscleQuery(id)`) are
module-private; export them again if something needs to prefetch.

## How it works

Both queries use `staleTime: Infinity, gcTime: Infinity`: the content is static
reference data, so each muscle is fetched once per session. The query
function's `AbortSignal` is passed through to `fetch`.

## Depends on

[anatomy.ts](anatomy.md), `@tanstack/react-query`.

## Used by

[App](../App.md) (`useMuscles`), [MuscleDetail](../features/muscle-detail/MuscleDetail.md) (`useMuscle`).

## Tests

Indirectly by [App.test](../App.test.md).

## Gotchas / TODO

- Nothing prefetches a muscle on hover; exporting `muscleQuery` and calling
  `queryClient.prefetchQuery(muscleQuery(id))` in the roster would make
  selection instant.
