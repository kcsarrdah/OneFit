package controllers

import (
	"net/http"

	"onefit/backend/services"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type ExerciseController struct {
	exerciseService *services.ExerciseService
}

func NewExerciseController(db *gorm.DB) *ExerciseController {
	return &ExerciseController{
		exerciseService: services.NewExerciseService(db),
	}
}

// GetExercises returns list of exercises with optional filters
func (ec *ExerciseController) GetExercises(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	// Query parameters for filtering
	muscleGroup := c.Query("muscle_group")
	equipment := c.Query("equipment")
	search := c.Query("search")
	includeCustom := c.DefaultQuery("include_custom", "true") == "true"

	exercises, err := ec.exerciseService.GetExercises(userModel.ID, muscleGroup, equipment, search, includeCustom)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch exercises"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"exercises": exercises,
		"count":     len(exercises),
	})
}

// GetExercise returns a single exercise by ID
func (ec *ExerciseController) GetExercise(c *gin.Context) {
	exerciseID, ok := uintParam(c, "id", "Invalid exercise ID")
	if !ok {
		return
	}

	exercise, err := ec.exerciseService.GetExerciseByID(exerciseID)
	if err != nil {
		respondError(c, err, "Exercise not found", "Failed to fetch exercise")
		return
	}

	c.JSON(http.StatusOK, gin.H{"exercise": exercise})
}

// CreateExercise creates a new custom exercise
func (ec *ExerciseController) CreateExercise(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	type CreateExerciseInput struct {
		Name         string `json:"name" binding:"required"`
		MuscleGroups string `json:"muscle_groups"`
		Equipment    string `json:"equipment"`
		Instructions string `json:"instructions"`
	}

	var input CreateExerciseInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	exercise, err := ec.exerciseService.CreateCustomExercise(userModel.ID, input.Name, input.MuscleGroups, input.Equipment, input.Instructions)
	if err != nil {
		respondError(c, err, "Exercise not found", "Failed to create exercise")
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":  "Exercise created successfully",
		"exercise": exercise,
	})
}

// UpdateExercise updates an existing custom exercise
func (ec *ExerciseController) UpdateExercise(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	exerciseID, ok := uintParam(c, "id", "Invalid exercise ID")
	if !ok {
		return
	}

	type UpdateExerciseInput struct {
		Name         *string `json:"name"`
		MuscleGroups *string `json:"muscle_groups"`
		Equipment    *string `json:"equipment"`
		Instructions *string `json:"instructions"`
	}

	var input UpdateExerciseInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	exercise, err := ec.exerciseService.UpdateCustomExercise(userModel.ID, exerciseID, input.Name, input.MuscleGroups, input.Equipment, input.Instructions)
	if err != nil {
		respondError(c, err, "Exercise not found or not owned by user", "Failed to update exercise")
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":  "Exercise updated successfully",
		"exercise": exercise,
	})
}

// DeleteExercise deletes a custom exercise
func (ec *ExerciseController) DeleteExercise(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	exerciseID, ok := uintParam(c, "id", "Invalid exercise ID")
	if !ok {
		return
	}

	err := ec.exerciseService.DeleteCustomExercise(userModel.ID, exerciseID)
	if err != nil {
		respondError(c, err, "Exercise not found or not owned by user", "Failed to delete exercise")
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Exercise deleted successfully"})
}
