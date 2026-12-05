package controllers

import (
	"net/http"
	"strconv"
	"time"

	"onefit/backend/services"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type WorkoutController struct {
	workoutService *services.WorkoutService
}

func NewWorkoutController(db *gorm.DB) *WorkoutController {
	return &WorkoutController{
		workoutService: services.NewWorkoutService(db),
	}
}

// GetWorkouts returns user's workout history
func (wc *WorkoutController) GetWorkouts(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	// Query parameters
	limit := c.DefaultQuery("limit", "20")
	offset := c.DefaultQuery("offset", "0")
	startDate := c.Query("start_date") // YYYY-MM-DD
	endDate := c.Query("end_date")     // YYYY-MM-DD

	limitInt, _ := strconv.Atoi(limit)
	offsetInt, _ := strconv.Atoi(offset)

	workouts, total, err := wc.workoutService.GetUserWorkouts(userModel.ID, limitInt, offsetInt, startDate, endDate)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch workouts"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"workouts": workouts,
		"total":    total,
		"limit":    limitInt,
		"offset":   offsetInt,
	})
}

// GetWorkout returns a single workout with all details
func (wc *WorkoutController) GetWorkout(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	workoutID, ok := uintParam(c, "id", "Invalid workout ID")
	if !ok {
		return
	}

	workout, err := wc.workoutService.GetWorkoutWithDetails(userModel.ID, workoutID)
	if err != nil {
		respondError(c, err, "Workout not found", "Failed to fetch workout")
		return
	}

	c.JSON(http.StatusOK, gin.H{"workout": workout})
}

// StartWorkout creates a new workout session
func (wc *WorkoutController) StartWorkout(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	type StartWorkoutInput struct {
		Name       string `json:"name" binding:"required"`
		TemplateID *uint  `json:"template_id"` // Optional - can start from template or freestyle
		Notes      string `json:"notes"`
	}

	var input StartWorkoutInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	workout, err := wc.workoutService.StartWorkout(userModel.ID, input.Name, input.TemplateID, input.Notes)
	if err != nil {
		respondError(c, err, "Workout not found", "Failed to start workout")
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Workout started successfully",
		"workout": workout,
	})
}

// UpdateWorkout updates workout details or finishes the workout
func (wc *WorkoutController) UpdateWorkout(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	workoutID, ok := uintParam(c, "id", "Invalid workout ID")
	if !ok {
		return
	}

	type UpdateWorkoutInput struct {
		Name     *string    `json:"name"`
		Notes    *string    `json:"notes"`
		EndedAt  *time.Time `json:"ended_at"`  // Set to finish workout
		IsActive *bool      `json:"is_active"` // Set to false to finish workout
	}

	var input UpdateWorkoutInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	workout, err := wc.workoutService.UpdateWorkout(userModel.ID, workoutID, input.Name, input.Notes, input.EndedAt, input.IsActive)
	if err != nil {
		respondError(c, err, "Workout not found or not owned by user", "Failed to update workout")
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Workout updated successfully",
		"workout": workout,
	})
}

// DeleteWorkout deletes a workout session
func (wc *WorkoutController) DeleteWorkout(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	workoutID, ok := uintParam(c, "id", "Invalid workout ID")
	if !ok {
		return
	}

	err := wc.workoutService.DeleteWorkout(userModel.ID, workoutID)
	if err != nil {
		respondError(c, err, "Workout not found or not owned by user", "Failed to delete workout")
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Workout deleted successfully"})
}

// GetActiveWorkout returns user's currently active workout
func (wc *WorkoutController) GetActiveWorkout(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	workout, err := wc.workoutService.GetActiveWorkout(userModel.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch active workout"})
		return
	}

	if workout == nil {
		c.JSON(http.StatusOK, gin.H{"workout": nil, "message": "No active workout"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"workout": workout})
}

// GetWorkoutStats returns workout statistics for the user
func (wc *WorkoutController) GetWorkoutStats(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	// Default to 30 days if not specified
	days := c.DefaultQuery("days", "30")
	daysInt, err := strconv.Atoi(days)
	if err != nil || daysInt <= 0 {
		daysInt = 30
	}

	stats, err := wc.workoutService.GetWorkoutStats(userModel.ID, daysInt)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch workout stats"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"stats": stats})
}
