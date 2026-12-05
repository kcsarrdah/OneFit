# `controllers/workout_controller.go`

## Purpose

HTTP handlers for the workout lifecycle: history, start, active, stats, update/finish, delete. Exercises in a session and set logging are in [workout_exercise_controller.go](workout_exercise_controller.md), on the same `WorkoutController`.

## Public API

```go
type WorkoutController struct { /* workoutService */ }
func NewWorkoutController(db *gorm.DB) *WorkoutController
func (wc *WorkoutController) GetWorkouts(c *gin.Context)
func (wc *WorkoutController) GetWorkout(c *gin.Context)
func (wc *WorkoutController) StartWorkout(c *gin.Context)
func (wc *WorkoutController) UpdateWorkout(c *gin.Context)
func (wc *WorkoutController) DeleteWorkout(c *gin.Context)
func (wc *WorkoutController) GetActiveWorkout(c *gin.Context)
func (wc *WorkoutController) GetWorkoutStats(c *gin.Context)
```

All routes: Auth Firebase.

| Method | Path | Request | Response |
|---|---|---|---|
| `GET` | `/api/workouts/` | query `limit`? (20), `offset`? (0), `start_date`?, `end_date`? | `200 {"workouts": [WorkoutSession], "total", "limit", "offset"}` |
| `POST` | `/api/workouts/` | `{"name": string (required), "template_id"?: uint, "notes"?}` | `201 {"message": "Workout started successfully", "workout"}` |
| `GET` | `/api/workouts/active` | none | `200 {"workout": WorkoutSession}` or `200 {"workout": null, "message": "No active workout"}` |
| `GET` | `/api/workouts/stats` | query `days`? (30) | `200 {"stats": {total_workouts, total_minutes, total_sets, average_duration_minutes, period_days}}` |
| `GET` | `/api/workouts/:id` | none | `200 {"workout": WorkoutSession}` |
| `PUT` | `/api/workouts/:id` | `{"name"?, "notes"?, "ended_at"?: RFC3339, "is_active"?: bool}` | `200 {"message": "Workout updated successfully", "workout"}` |
| `DELETE` | `/api/workouts/:id` | none | `200 {"message": "Workout deleted successfully"}` |

Errors: 400 `Invalid workout ID` / binding / blank name (service message); 404 `Workout not found` / `Workout not found or not owned by user` / `template not found or not accessible`; 500 `Failed to ...` (and the [context.go](context.md) errors if the user is missing). Full detail: [API.md#workouts-apiworkouts](../API.md#workouts-apiworkouts).

## How it works

Read the user with [`currentUser`](context.md), parse ids with [`uintParam`](context.md), call `WorkoutService`, and map errors through [`respondError`](errors.md): `gorm.ErrRecordNotFound` → 404 with the handler's message, typed service errors → 400/404/409 with the service's message, anything else → 500 `Failed to ...`. `limit`/`offset` use `strconv.Atoi` with errors ignored (bad value → 0). `days` falls back to 30 when invalid or ≤ 0.

## Depends on

[services/workout_service.go](../services/workout_service.md), [context.go](context.md), [errors.go](errors.md), `gin`, `gorm`.

## Used by

[routes/workout_routes.go](../routes/workout_routes.md).

## Tests

[controllers/errors_test.go](errors_test.md) checks the 400/404/409 mappings end to end.

## Gotchas / TODO

- `?limit=abc` → 0 → empty page (GORM emits `LIMIT 0`); `?limit=-1` → no limit.
- `PUT /:id` responds without exercises (`"exercises": null`); refetch with `GET /:id` for the full workout.
- `start_date` / `end_date` are not validated.
