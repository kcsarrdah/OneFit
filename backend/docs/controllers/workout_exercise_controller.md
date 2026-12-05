# `controllers/workout_exercise_controller.go`

## Purpose

HTTP handlers for the exercises inside a workout session and the sets logged on them. Methods on `WorkoutController` (declared in [workout_controller.go](workout_controller.md)); split out to keep each file small.

## Public API

```go
func (wc *WorkoutController) AddExerciseToWorkout(c *gin.Context)
func (wc *WorkoutController) UpdateSessionExercise(c *gin.Context)
func (wc *WorkoutController) RemoveExerciseFromWorkout(c *gin.Context)
func (wc *WorkoutController) LogSet(c *gin.Context)
func (wc *WorkoutController) UpdateSet(c *gin.Context)
func (wc *WorkoutController) DeleteSet(c *gin.Context)
```

Unexported: `setInput`, the shared body of `LogSet` and `UpdateSet`.

All routes: Auth Firebase. `:exercise_id` = **SessionExercise** ID (`workout.exercises[].ID`).

| Method | Path | Request | Response |
|---|---|---|---|
| `POST` | `/api/workouts/:id/exercises` | `{"exercise_id": uint (required), "order_index"?, "notes"?}` | `201 {"message": "Exercise added to workout successfully", "session_exercise"}` |
| `PUT` | `/api/workouts/:id/exercises/:exercise_id` | `{"order_index"?, "notes"?, "completed_at"?: RFC3339}` | `200 {"message": "Session exercise updated successfully", "session_exercise"}` |
| `DELETE` | `/api/workouts/:id/exercises/:exercise_id` | none | `200 {"message": "Exercise removed from workout successfully"}` |
| `POST` | `/api/workouts/:id/exercises/:exercise_id/sets` | `{"reps"?, "weight"?, "duration_seconds"?, "distance_meters"?, "rpe"?}` (≥1 of the first four) | `201 {"message": "Set logged successfully", "set": ExerciseSet}` |
| `PUT` | `/api/workouts/:id/sets/:set_id` | same fields, optional | `200 {"message": "Set updated successfully", "set"}` |
| `DELETE` | `/api/workouts/:id/sets/:set_id` | none | `200 {"message": "Set deleted successfully"}` |

Errors: 400 `Invalid workout ID` / `Invalid session exercise ID` / `Invalid set ID` / binding / set with no metric (service message); 404 `Workout or exercise not found` / `Session exercise not found` / `Set not found`; 500 `Failed to ...`. Full detail: [API.md#workouts-apiworkouts](../API.md#workouts-apiworkouts).

## How it works

Same shape as every handler: [`currentUser`](context.md), [`uintParam`](context.md) for each path id, bind JSON, call [WorkoutService](../services/workout_exercise_service.md), map errors with [`respondError`](errors.md).

## Depends on

[services/workout_exercise_service.go](../services/workout_exercise_service.md), [context.go](context.md), [errors.go](errors.md), `gin`.

## Used by

[routes/workout_routes.go](../routes/workout_routes.md).

## Tests

[controllers/errors_test.go](errors_test.md) covers the 400/404 mappings for these routes through the test router in [helpers_test.go](helpers_test.md).

## Gotchas / TODO

- Set fields cannot be cleared to `null` once set (nil means "leave unchanged").
