package controllers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

// setInput is the body of POST and PUT on a set. Every field is optional.
type setInput struct {
	Reps            *int     `json:"reps"`
	Weight          *float64 `json:"weight"`
	DurationSeconds *int     `json:"duration_seconds"`
	DistanceMeters  *float64 `json:"distance_meters"`
	RPE             *int     `json:"rpe"` // Rate of Perceived Exertion (1-10)
}

// AddExerciseToWorkout adds an exercise to a workout session
func (wc *WorkoutController) AddExerciseToWorkout(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	workoutID, ok := uintParam(c, "id", "Invalid workout ID")
	if !ok {
		return
	}

	type AddExerciseInput struct {
		ExerciseID uint   `json:"exercise_id" binding:"required"`
		OrderIndex int    `json:"order_index"`
		Notes      string `json:"notes"`
	}

	var input AddExerciseInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	sessionExercise, err := wc.workoutService.AddExerciseToWorkout(userModel.ID, workoutID, input.ExerciseID, input.OrderIndex, input.Notes)
	if err != nil {
		respondError(c, err, "Workout or exercise not found", "Failed to add exercise to workout")
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":          "Exercise added to workout successfully",
		"session_exercise": sessionExercise,
	})
}

// UpdateSessionExercise updates exercise details within a workout
func (wc *WorkoutController) UpdateSessionExercise(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	workoutID, ok := uintParam(c, "id", "Invalid workout ID")
	if !ok {
		return
	}

	sessionExerciseID, ok := uintParam(c, "exercise_id", "Invalid session exercise ID")
	if !ok {
		return
	}

	type UpdateSessionExerciseInput struct {
		OrderIndex  *int       `json:"order_index"`
		Notes       *string    `json:"notes"`
		CompletedAt *time.Time `json:"completed_at"`
	}

	var input UpdateSessionExerciseInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	sessionExercise, err := wc.workoutService.UpdateSessionExercise(userModel.ID, workoutID, sessionExerciseID, input.OrderIndex, input.Notes, input.CompletedAt)
	if err != nil {
		respondError(c, err, "Session exercise not found", "Failed to update session exercise")
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":          "Session exercise updated successfully",
		"session_exercise": sessionExercise,
	})
}

// RemoveExerciseFromWorkout removes an exercise from a workout session
func (wc *WorkoutController) RemoveExerciseFromWorkout(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	workoutID, ok := uintParam(c, "id", "Invalid workout ID")
	if !ok {
		return
	}

	sessionExerciseID, ok := uintParam(c, "exercise_id", "Invalid session exercise ID")
	if !ok {
		return
	}

	err := wc.workoutService.RemoveExerciseFromWorkout(userModel.ID, workoutID, sessionExerciseID)
	if err != nil {
		respondError(c, err, "Session exercise not found", "Failed to remove exercise from workout")
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Exercise removed from workout successfully"})
}

// LogSet adds a set to an exercise in the workout
func (wc *WorkoutController) LogSet(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	workoutID, ok := uintParam(c, "id", "Invalid workout ID")
	if !ok {
		return
	}

	sessionExerciseID, ok := uintParam(c, "exercise_id", "Invalid session exercise ID")
	if !ok {
		return
	}

	var input setInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	exerciseSet, err := wc.workoutService.LogSet(userModel.ID, workoutID, sessionExerciseID, input.Reps, input.Weight, input.DurationSeconds, input.DistanceMeters, input.RPE)
	if err != nil {
		respondError(c, err, "Session exercise not found", "Failed to log set")
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Set logged successfully",
		"set":     exerciseSet,
	})
}

// UpdateSet updates a logged set
func (wc *WorkoutController) UpdateSet(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	workoutID, ok := uintParam(c, "id", "Invalid workout ID")
	if !ok {
		return
	}

	setID, ok := uintParam(c, "set_id", "Invalid set ID")
	if !ok {
		return
	}

	var input setInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	exerciseSet, err := wc.workoutService.UpdateSet(userModel.ID, workoutID, setID, input.Reps, input.Weight, input.DurationSeconds, input.DistanceMeters, input.RPE)
	if err != nil {
		respondError(c, err, "Set not found", "Failed to update set")
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Set updated successfully",
		"set":     exerciseSet,
	})
}

// DeleteSet removes a logged set
func (wc *WorkoutController) DeleteSet(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	workoutID, ok := uintParam(c, "id", "Invalid workout ID")
	if !ok {
		return
	}

	setID, ok := uintParam(c, "set_id", "Invalid set ID")
	if !ok {
		return
	}

	err := wc.workoutService.DeleteSet(userModel.ID, workoutID, setID)
	if err != nil {
		respondError(c, err, "Set not found", "Failed to delete set")
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Set deleted successfully"})
}
