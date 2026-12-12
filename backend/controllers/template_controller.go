package controllers

import (
	"net/http"

	"onefit/backend/services"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type TemplateController struct {
	templateService *services.TemplateService
}

func NewTemplateController(db *gorm.DB) *TemplateController {
	return &TemplateController{
		templateService: services.NewTemplateService(db),
	}
}

// GetTemplates returns user's workout templates
func (tc *TemplateController) GetTemplates(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	// Query parameters
	category := c.Query("category")
	includePublic := c.DefaultQuery("include_public", "false") == "true"

	templates, err := tc.templateService.GetUserTemplates(userModel.ID, category, includePublic)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch templates"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"templates": templates,
		"count":     len(templates),
	})
}

// GetTemplate returns a single template with exercises
func (tc *TemplateController) GetTemplate(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	templateID, ok := uintParam(c, "id", "Invalid template ID")
	if !ok {
		return
	}

	template, err := tc.templateService.GetTemplateWithExercises(userModel.ID, templateID)
	if err != nil {
		respondError(c, err, "Template not found", "Failed to fetch template")
		return
	}

	c.JSON(http.StatusOK, gin.H{"template": template})
}

// CreateTemplate creates a new workout template
func (tc *TemplateController) CreateTemplate(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	type CreateTemplateInput struct {
		Name        string `json:"name" binding:"required"`
		Description string `json:"description"`
		Category    string `json:"category"`
		IsPublic    bool   `json:"is_public"`
	}

	var input CreateTemplateInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	template, err := tc.templateService.CreateTemplate(userModel.ID, input.Name, input.Description, input.Category, input.IsPublic)
	if err != nil {
		respondError(c, err, "Template not found", "Failed to create template")
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":  "Template created successfully",
		"template": template,
	})
}

// UpdateTemplate updates an existing template
func (tc *TemplateController) UpdateTemplate(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	templateID, ok := uintParam(c, "id", "Invalid template ID")
	if !ok {
		return
	}

	type UpdateTemplateInput struct {
		Name        *string `json:"name"`
		Description *string `json:"description"`
		Category    *string `json:"category"`
		IsPublic    *bool   `json:"is_public"`
	}

	var input UpdateTemplateInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	template, err := tc.templateService.UpdateTemplate(userModel.ID, templateID, input.Name, input.Description, input.Category, input.IsPublic)
	if err != nil {
		respondError(c, err, "Template not found or not owned by user", "Failed to update template")
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":  "Template updated successfully",
		"template": template,
	})
}

// DeleteTemplate deletes a template
func (tc *TemplateController) DeleteTemplate(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	templateID, ok := uintParam(c, "id", "Invalid template ID")
	if !ok {
		return
	}

	err := tc.templateService.DeleteTemplate(userModel.ID, templateID)
	if err != nil {
		respondError(c, err, "Template not found or not owned by user", "Failed to delete template")
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Template deleted successfully"})
}

// AddExerciseToTemplate adds an exercise to a template
func (tc *TemplateController) AddExerciseToTemplate(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	templateID, ok := uintParam(c, "id", "Invalid template ID")
	if !ok {
		return
	}

	type AddExerciseInput struct {
		ExerciseID   uint     `json:"exercise_id" binding:"required"`
		OrderIndex   int      `json:"order_index"`
		TargetSets   int      `json:"target_sets"`
		TargetReps   string   `json:"target_reps"`
		TargetWeight *float64 `json:"target_weight"`
		RestSeconds  int      `json:"rest_seconds"`
	}

	var input AddExerciseInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	templateExercise, err := tc.templateService.AddExerciseToTemplate(
		userModel.ID,
		templateID,
		input.ExerciseID,
		input.OrderIndex,
		input.TargetSets,
		input.TargetReps,
		input.TargetWeight,
		input.RestSeconds,
	)
	if err != nil {
		respondError(c, err, "Template or exercise not found", "Failed to add exercise to template")
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":           "Exercise added to template successfully",
		"template_exercise": templateExercise,
	})
}

// RemoveExerciseFromTemplate removes an exercise from a template
func (tc *TemplateController) RemoveExerciseFromTemplate(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	templateID, ok := uintParam(c, "id", "Invalid template ID")
	if !ok {
		return
	}

	exerciseID, ok := uintParam(c, "exercise_id", "Invalid exercise ID")
	if !ok {
		return
	}

	err := tc.templateService.RemoveExerciseFromTemplate(userModel.ID, templateID, exerciseID)
	if err != nil {
		respondError(c, err, "Template exercise not found", "Failed to remove exercise from template")
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Exercise removed from template successfully"})
}

// UpdateTemplateExercise updates exercise details within a template
func (tc *TemplateController) UpdateTemplateExercise(c *gin.Context) {
	userModel, ok := currentUser(c)
	if !ok {
		return
	}

	templateID, ok := uintParam(c, "id", "Invalid template ID")
	if !ok {
		return
	}

	exerciseID, ok := uintParam(c, "exercise_id", "Invalid exercise ID")
	if !ok {
		return
	}

	type UpdateTemplateExerciseInput struct {
		OrderIndex   *int     `json:"order_index"`
		TargetSets   *int     `json:"target_sets"`
		TargetReps   *string  `json:"target_reps"`
		TargetWeight *float64 `json:"target_weight"`
		RestSeconds  *int     `json:"rest_seconds"`
	}

	var input UpdateTemplateExerciseInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	templateExercise, err := tc.templateService.UpdateTemplateExercise(
		userModel.ID,
		templateID,
		exerciseID,
		input.OrderIndex,
		input.TargetSets,
		input.TargetReps,
		input.TargetWeight,
		input.RestSeconds,
	)
	if err != nil {
		respondError(c, err, "Template exercise not found", "Failed to update template exercise")
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":           "Template exercise updated successfully",
		"template_exercise": templateExercise,
	})
}
