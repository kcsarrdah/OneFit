# `services/workout_service.go`

## Purpose

Workout sessions: history, start (freestyle or from a template), update/finish, delete, active workout, stats. Exercises within a session and set logging are in [workout_exercise_service.go](workout_exercise_service.md), on the same `WorkoutService`.

## Public API

```go
type WorkoutService struct { /* db */ }
func NewWorkoutService(db *gorm.DB) *WorkoutService

func (ws *WorkoutService) GetUserWorkouts(userID uint, limit, offset int, startDate, endDate string) ([]models.WorkoutSession, int64, error)
func (ws *WorkoutService) GetWorkoutWithDetails(userID, workoutID uint) (*models.WorkoutSession, error)
func (ws *WorkoutService) StartWorkout(userID uint, name string, templateID *uint, notes string) (*models.WorkoutSession, error)
func (ws *WorkoutService) UpdateWorkout(userID, workoutID uint, name, notes *string, endedAt *time.Time, isActive *bool) (*models.WorkoutSession, error)
func (ws *WorkoutService) DeleteWorkout(userID, workoutID uint) error
func (ws *WorkoutService) GetActiveWorkout(userID uint) (*models.WorkoutSession, error) // (nil, nil) if none
func (ws *WorkoutService) GetWorkoutStats(userID uint, days int) (map[string]interface{}, error)
```

Unexported: `withWorkoutDetails(db)`, the preload chain shared by `GetWorkoutWithDetails` and `GetActiveWorkout`.

## How it works

- Ownership: every method filters by `user_id` (nested rows: see [workout_exercise_service.go](workout_exercise_service.md)). Not found → `gorm.ErrRecordNotFound`.
- `GetUserWorkouts`: optional `started_at >= "<start> 00:00:00"` / `<= "<end> 23:59:59"` (string comparison against SQLite's stored text), `Count` for `total`, then preload `Template`, `Exercises.Exercise`, `Exercises.Sets` with `started_at DESC`, limit/offset. (Verified: limit and total behave correctly together.)
- `GetWorkoutWithDetails` / `GetActiveWorkout` (`withWorkoutDetails`): preload exercises by `order_index`, sets by `set_number`. Active = `ended_at IS NULL`, first by primary key.
- `StartWorkout`: template must be own or public; creates the session (`StartedAt = now`), copies template exercises (notes `"Target: N sets of R"`); if copying fails it deletes the session and returns `failed to copy template exercises: …` (wrapping the cause). Returns full details.
- `UpdateWorkout`: non-blank name, notes; `endedAt` sets end + `DurationMinutes` (truncated minutes); else `isActive == false` ends now if not ended.
- Errors ([errors.go](errors.md)): a blank name wraps `ErrInvalidInput`; a template that is missing or not the caller's (and not public) wraps `ErrNotFound`. Missing rows are `gorm.ErrRecordNotFound`.
- `DeleteWorkout`: in one transaction, soft-delete the children first (sets, then session exercises), then the workout. Soft deletes never trigger `ON DELETE CASCADE`, so the service does it.
- `GetWorkoutStats`: window `now - days`. `total_workouts`, `total_minutes` over finished sessions; `total_sets` over sets joined to sessions in the window, skipping sets whose session exercise or workout is soft-deleted (also covers rows orphaned before deletes cascaded); `average_duration_minutes = total_minutes / total_workouts`.

## Depends on

[models/workout_session.go](../models/workout_session.md), [models/workout_template.go](../models/workout_template.md), [models/exercise.go](../models/exercise.md), [errors.go](errors.md), `gorm`.

## Used by

[controllers/workout_controller.go](../controllers/workout_controller.md).

## Tests

[workout_service_test.go](workout_service_test.md): delete cascades and stats after deletes.

## Gotchas / TODO

- Workouts deleted before the cascade fix still have live `session_exercises`/`exercise_sets` rows. Stats ignore them, but they still count as "in use" when deleting a custom exercise.
- `total_sets` also counts sets from unfinished workouts, while `total_workouts`/`total_minutes` only count finished ones.
- `StartWorkout` does not block a second active workout; `GetActiveWorkout` then returns the oldest.
- `UpdateWorkout` accepts an `ended_at` before `started_at` (negative duration) and lets a finished workout be re-ended.
- Multi-step writes (start from template) use a manual delete instead of a transaction; the `total_minutes` scan ignores errors.
