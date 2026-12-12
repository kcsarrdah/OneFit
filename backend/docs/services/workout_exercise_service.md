# `services/workout_exercise_service.go`

## Purpose

The exercises inside a workout session and their sets: add, update, remove an exercise; log, update, delete a set. Methods on `WorkoutService` (declared in [workout_service.go](workout_service.md)); split out to keep each file small.

## Public API

```go
func (ws *WorkoutService) AddExerciseToWorkout(userID, workoutID, exerciseID uint, orderIndex int, notes string) (*models.SessionExercise, error)
func (ws *WorkoutService) UpdateSessionExercise(userID, workoutID, sessionExerciseID uint, orderIndex *int, notes *string, completedAt *time.Time) (*models.SessionExercise, error)
func (ws *WorkoutService) RemoveExerciseFromWorkout(userID, workoutID, sessionExerciseID uint) error
func (ws *WorkoutService) LogSet(userID, workoutID, sessionExerciseID uint, reps *int, weight *float64, durationSeconds *int, distanceMeters *float64, rpe *int) (*models.ExerciseSet, error)
func (ws *WorkoutService) UpdateSet(userID, workoutID, setID uint, reps *int, weight *float64, durationSeconds *int, distanceMeters *float64, rpe *int) (*models.ExerciseSet, error)
func (ws *WorkoutService) DeleteSet(userID, workoutID, setID uint) error
```

Unexported ownership lookups, both returning `gorm.ErrRecordNotFound` when the row is missing or not the caller's:

```go
func (ws *WorkoutService) findOwnedSessionExercise(userID, workoutID, sessionExerciseID uint) (models.SessionExercise, error)
func (ws *WorkoutService) findOwnedSet(userID, workoutID, setID uint) (models.ExerciseSet, error)
```

## How it works

- Ownership: nested rows are checked by joining up to `workout_sessions` (`session_exercises.session_id = ? AND workout_sessions.user_id = ?`; sets join through `session_exercises`).
- `AddExerciseToWorkout`: the workout must be the caller's and the exercise must exist; `orderIndex == 0` → `MAX(order_index) + 1`. Returns the row with `Exercise` preloaded.
- `UpdateSessionExercise`: applies the non-nil fields, saves, reloads with `Exercise`.
- `RemoveExerciseFromWorkout`: in one transaction, soft-deletes the exercise's sets, then the session exercise (soft deletes never trigger `ON DELETE CASCADE`).
- `LogSet`: requires one of reps/weight/duration/distance (else `ErrInvalidInput`); `SetNumber = MAX(set_number) + 1`; `CompletedAt = now`.
- `UpdateSet`: applies the non-nil fields. `DeleteSet`: soft delete.

## Depends on

[models/workout_session.go](../models/workout_session.md), [models/exercise.go](../models/exercise.md), [errors.go](errors.md), `gorm`.

## Used by

[controllers/workout_exercise_controller.go](../controllers/workout_exercise_controller.md).

## Tests

[workout_service_test.go](workout_service_test.md): removing an exercise soft-deletes its sets. Set logging and updates are covered only through the HTTP error tests in [controllers/errors_test.go](../controllers/errors_test.md).

## Gotchas / TODO

- `findOwnedSet` does not filter soft-deleted `session_exercises` in the join, so sets of a removed exercise can still be edited (they are soft-deleted with it since the cascade fix, so only older rows are affected).
- `RPE` is not range-checked; set fields cannot be cleared to null once set.
- The `MAX(...)` scans ignore errors.
