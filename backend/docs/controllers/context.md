# `controllers/context.go`

## Purpose

Two helpers every DB-backed handler starts with: read the signed-in user from the Gin context, and parse a numeric path id. Each writes the error response itself, so a handler just returns on `false`.

## Public API

none (unexported):

```go
func currentUser(c *gin.Context) (*models.User, bool)
func uintParam(c *gin.Context, name, invalidMsg string) (uint, bool)
```

## How it works

- `currentUser` reads the `user` key set by [middleware/auth.go](../middleware/auth.md). Missing → `500 {"error": "user not found in context"}`; wrong type → `500 {"error": "invalid user type in context"}`. Both only happen if a route is mounted without the middleware.
- `uintParam` parses `c.Param(name)` with `strconv.ParseUint(…, 10, 32)`. Invalid → `400 {"error": invalidMsg}` (e.g. `"Invalid workout ID"`).

## Depends on

[models/user.go](../models/user.md), `gin`.

## Used by

[exercise_controller.go](exercise_controller.md), [template_controller.go](template_controller.md), [user_controller.go](user_controller.md), [workout_controller.go](workout_controller.md), [workout_exercise_controller.go](workout_exercise_controller.md).

## Tests

Indirectly, through [errors_test.go](errors_test.md) (invalid ids → 400).

## Gotchas / TODO

- The fasting and water controllers still read `c.GetUint("userId")` and parse ids inline.
