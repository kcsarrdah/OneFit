package services

import (
	"errors"
	"fmt"
	"time"

	"onefit/backend/models"

	"gorm.io/gorm"
)

type WorkoutService struct {
	db *gorm.DB
}

func NewWorkoutService(db *gorm.DB) *WorkoutService {
	return &WorkoutService{db: db}
}

// withWorkoutDetails preloads a workout's template, exercises (by order_index)
// and their sets (by set_number).
func withWorkoutDetails(db *gorm.DB) *gorm.DB {
	return db.Preload("Template").
		Preload("Exercises.Exercise").
		Preload("Exercises.Sets", func(db *gorm.DB) *gorm.DB {
			return db.Order("set_number ASC")
		}).
		Preload("Exercises", func(db *gorm.DB) *gorm.DB {
			return db.Order("order_index ASC")
		})
}

// GetUserWorkouts returns user's workout history with pagination and date filtering
func (ws *WorkoutService) GetUserWorkouts(userID uint, limit, offset int, startDate, endDate string) ([]models.WorkoutSession, int64, error) {
	var workouts []models.WorkoutSession
	var total int64

	query := ws.db.Model(&models.WorkoutSession{}).Where("user_id = ?", userID)

	// Apply date filters if provided
	if startDate != "" {
		query = query.Where("started_at >= ?", startDate+" 00:00:00")
	}
	if endDate != "" {
		query = query.Where("started_at <= ?", endDate+" 23:59:59")
	}

	// Get total count
	query.Count(&total)

	// Get paginated results with preloaded data
	err := query.Preload("Template").
		Preload("Exercises.Exercise").
		Preload("Exercises.Sets").
		Order("started_at DESC").
		Limit(limit).
		Offset(offset).
		Find(&workouts).Error

	return workouts, total, err
}

// GetWorkoutWithDetails returns a single workout with all exercises and sets
func (ws *WorkoutService) GetWorkoutWithDetails(userID, workoutID uint) (*models.WorkoutSession, error) {
	var workout models.WorkoutSession

	err := withWorkoutDetails(ws.db).Where("id = ? AND user_id = ?", workoutID, userID).
		First(&workout).Error

	return &workout, err
}

// StartWorkout creates a new workout session
func (ws *WorkoutService) StartWorkout(userID uint, name string, templateID *uint, notes string) (*models.WorkoutSession, error) {
	// Validate name
	if name == "" {
		return nil, newError(ErrInvalidInput, "workout name is required")
	}

	// If starting from template, verify template exists and user has access
	if templateID != nil {
		var template models.WorkoutTemplate
		err := ws.db.Where("id = ? AND (user_id = ? OR is_public = ?)", *templateID, userID, true).First(&template).Error
		if err != nil {
			return nil, newError(ErrNotFound, "template not found or not accessible")
		}
	}

	// Create workout session
	workout := models.WorkoutSession{
		UserID:     userID,
		TemplateID: templateID,
		Name:       name,
		StartedAt:  time.Now(),
		Notes:      notes,
	}

	// Create the session and copy the template's exercises together, so a
	// failed copy leaves no half-built workout behind.
	err := ws.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&workout).Error; err != nil {
			return err
		}
		if templateID == nil {
			return nil
		}
		if err := copyTemplateExercisesToSession(tx, workout.ID, *templateID); err != nil {
			return fmt.Errorf("failed to copy template exercises: %w", err)
		}
		return nil
	})
	if err != nil {
		return nil, err
	}

	// Load the complete workout with exercises
	return ws.GetWorkoutWithDetails(userID, workout.ID)
}

// copyTemplateExercisesToSession copies exercises from template to workout session
func copyTemplateExercisesToSession(tx *gorm.DB, sessionID, templateID uint) error {
	// Get template exercises
	var templateExercises []models.TemplateExercise
	err := tx.Where("template_id = ?", templateID).Order("order_index ASC").Find(&templateExercises).Error
	if err != nil {
		return err
	}

	// Create session exercises from template exercises
	for _, templateExercise := range templateExercises {
		sessionExercise := models.SessionExercise{
			SessionID:  sessionID,
			ExerciseID: templateExercise.ExerciseID,
			OrderIndex: templateExercise.OrderIndex,
			Notes:      fmt.Sprintf("Target: %d sets of %s", templateExercise.TargetSets, templateExercise.TargetReps),
		}

		err = tx.Create(&sessionExercise).Error
		if err != nil {
			return err
		}
	}

	return nil
}

// UpdateWorkout updates workout details or finishes the workout
func (ws *WorkoutService) UpdateWorkout(userID, workoutID uint, name, notes *string, endedAt *time.Time, isActive *bool) (*models.WorkoutSession, error) {
	// Find and verify ownership
	var workout models.WorkoutSession
	err := ws.db.Where("id = ? AND user_id = ?", workoutID, userID).First(&workout).Error
	if err != nil {
		return nil, err
	}

	// Update fields if provided
	if name != nil && *name != "" {
		workout.Name = *name
	}

	if notes != nil {
		workout.Notes = *notes
	}

	// Handle workout completion
	if endedAt != nil {
		workout.EndedAt = endedAt
		// Calculate duration in minutes
		duration := int(endedAt.Sub(workout.StartedAt).Minutes())
		workout.DurationMinutes = &duration
	} else if isActive != nil && !*isActive && workout.EndedAt == nil {
		// If marking as inactive and not already ended, set end time to now
		now := time.Now()
		workout.EndedAt = &now
		duration := int(now.Sub(workout.StartedAt).Minutes())
		workout.DurationMinutes = &duration
	}

	// Save updates
	err = ws.db.Save(&workout).Error
	if err != nil {
		return nil, err
	}

	return &workout, nil
}

// DeleteWorkout deletes a workout session and all associated data
func (ws *WorkoutService) DeleteWorkout(userID, workoutID uint) error {
	// Verify ownership
	var workout models.WorkoutSession
	err := ws.db.Where("id = ? AND user_id = ?", workoutID, userID).First(&workout).Error
	if err != nil {
		return err
	}

	// Deletes are soft, so ON DELETE CASCADE never fires: delete the children too
	return ws.db.Transaction(func(tx *gorm.DB) error {
		sessionExerciseIDs := tx.Model(&models.SessionExercise{}).Select("id").Where("session_id = ?", workout.ID)
		if err := tx.Where("session_exercise_id IN (?)", sessionExerciseIDs).Delete(&models.ExerciseSet{}).Error; err != nil {
			return err
		}
		if err := tx.Where("session_id = ?", workout.ID).Delete(&models.SessionExercise{}).Error; err != nil {
			return err
		}
		return tx.Delete(&workout).Error
	})
}

// GetActiveWorkout returns user's currently active workout (if any)
func (ws *WorkoutService) GetActiveWorkout(userID uint) (*models.WorkoutSession, error) {
	var workout models.WorkoutSession

	err := withWorkoutDetails(ws.db).Where("user_id = ? AND ended_at IS NULL", userID).
		First(&workout).Error

	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil // No active workout is not an error
	}

	return &workout, err
}

// GetWorkoutStats returns workout statistics for a user
func (ws *WorkoutService) GetWorkoutStats(userID uint, days int) (map[string]interface{}, error) {
	stats := make(map[string]interface{})

	// Calculate date range
	endDate := time.Now()
	startDate := endDate.AddDate(0, 0, -days)

	// Total workouts in period
	var totalWorkouts int64
	err := ws.db.Model(&models.WorkoutSession{}).
		Where("user_id = ? AND started_at >= ? AND ended_at IS NOT NULL", userID, startDate).
		Count(&totalWorkouts).Error
	if err != nil {
		return nil, err
	}

	// Total workout time in minutes
	var totalMinutes int
	ws.db.Model(&models.WorkoutSession{}).
		Where("user_id = ? AND started_at >= ? AND ended_at IS NOT NULL", userID, startDate).
		Select("COALESCE(SUM(duration_minutes), 0)").
		Scan(&totalMinutes)

	// Total sets logged. GORM only adds deleted_at for exercise_sets, so
	// exclude sets whose exercise or workout was deleted here.
	var totalSets int64
	err = ws.db.Model(&models.ExerciseSet{}).
		Joins("JOIN session_exercises ON exercise_sets.session_exercise_id = session_exercises.id").
		Joins("JOIN workout_sessions ON session_exercises.session_id = workout_sessions.id").
		Where("workout_sessions.user_id = ? AND workout_sessions.started_at >= ?", userID, startDate).
		Where("session_exercises.deleted_at IS NULL AND workout_sessions.deleted_at IS NULL").
		Count(&totalSets).Error
	if err != nil {
		return nil, err
	}

	// Average workout duration
	var avgDuration float64
	if totalWorkouts > 0 {
		avgDuration = float64(totalMinutes) / float64(totalWorkouts)
	}

	stats["total_workouts"] = totalWorkouts
	stats["total_minutes"] = totalMinutes
	stats["total_sets"] = totalSets
	stats["average_duration_minutes"] = avgDuration
	stats["period_days"] = days

	return stats, nil
}
