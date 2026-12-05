package services

import (
	"time"

	"onefit/backend/models"

	"gorm.io/gorm"
)

// findOwnedSessionExercise loads a session exercise that belongs to workoutID
// and to a workout owned by userID (gorm.ErrRecordNotFound otherwise).
func (ws *WorkoutService) findOwnedSessionExercise(userID, workoutID, sessionExerciseID uint) (models.SessionExercise, error) {
	var sessionExercise models.SessionExercise
	err := ws.db.Joins("JOIN workout_sessions ON session_exercises.session_id = workout_sessions.id").
		Where("session_exercises.id = ? AND session_exercises.session_id = ? AND workout_sessions.user_id = ?", sessionExerciseID, workoutID, userID).
		First(&sessionExercise).Error
	return sessionExercise, err
}

// findOwnedSet loads a set that belongs to workoutID, owned by userID
// (gorm.ErrRecordNotFound otherwise).
func (ws *WorkoutService) findOwnedSet(userID, workoutID, setID uint) (models.ExerciseSet, error) {
	var exerciseSet models.ExerciseSet
	err := ws.db.Joins("JOIN session_exercises ON exercise_sets.session_exercise_id = session_exercises.id").
		Joins("JOIN workout_sessions ON session_exercises.session_id = workout_sessions.id").
		Where("exercise_sets.id = ? AND workout_sessions.id = ? AND workout_sessions.user_id = ?", setID, workoutID, userID).
		First(&exerciseSet).Error
	return exerciseSet, err
}

// AddExerciseToWorkout adds an exercise to a workout session
func (ws *WorkoutService) AddExerciseToWorkout(userID, workoutID, exerciseID uint, orderIndex int, notes string) (*models.SessionExercise, error) {
	// Verify workout ownership
	var workout models.WorkoutSession
	err := ws.db.Where("id = ? AND user_id = ?", workoutID, userID).First(&workout).Error
	if err != nil {
		return nil, err
	}

	// Verify exercise exists
	var exercise models.Exercise
	err = ws.db.First(&exercise, exerciseID).Error
	if err != nil {
		return nil, err
	}

	// If orderIndex is 0, set it to the next available position
	if orderIndex == 0 {
		var maxOrder int
		ws.db.Model(&models.SessionExercise{}).Where("session_id = ?", workoutID).Select("COALESCE(MAX(order_index), 0)").Scan(&maxOrder)
		orderIndex = maxOrder + 1
	}

	// Create session exercise
	sessionExercise := models.SessionExercise{
		SessionID:  workoutID,
		ExerciseID: exerciseID,
		OrderIndex: orderIndex,
		Notes:      notes,
	}

	err = ws.db.Create(&sessionExercise).Error
	if err != nil {
		return nil, err
	}

	// Load with exercise data
	err = ws.db.Preload("Exercise").First(&sessionExercise, sessionExercise.ID).Error
	if err != nil {
		return nil, err
	}

	return &sessionExercise, nil
}

// UpdateSessionExercise updates exercise details within a workout
func (ws *WorkoutService) UpdateSessionExercise(userID, workoutID, sessionExerciseID uint, orderIndex *int, notes *string, completedAt *time.Time) (*models.SessionExercise, error) {
	sessionExercise, err := ws.findOwnedSessionExercise(userID, workoutID, sessionExerciseID)
	if err != nil {
		return nil, err
	}

	// Update fields if provided
	if orderIndex != nil {
		sessionExercise.OrderIndex = *orderIndex
	}

	if notes != nil {
		sessionExercise.Notes = *notes
	}

	if completedAt != nil {
		sessionExercise.CompletedAt = completedAt
	}

	// Save updates
	err = ws.db.Save(&sessionExercise).Error
	if err != nil {
		return nil, err
	}

	// Load with exercise data
	err = ws.db.Preload("Exercise").First(&sessionExercise, sessionExercise.ID).Error
	if err != nil {
		return nil, err
	}

	return &sessionExercise, nil
}

// RemoveExerciseFromWorkout removes an exercise and its sets from a workout session
func (ws *WorkoutService) RemoveExerciseFromWorkout(userID, workoutID, sessionExerciseID uint) error {
	sessionExercise, err := ws.findOwnedSessionExercise(userID, workoutID, sessionExerciseID)
	if err != nil {
		return err
	}

	// Deletes are soft, so ON DELETE CASCADE never fires: delete the sets too
	return ws.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("session_exercise_id = ?", sessionExercise.ID).Delete(&models.ExerciseSet{}).Error; err != nil {
			return err
		}
		return tx.Delete(&sessionExercise).Error
	})
}

// LogSet adds a set to an exercise in the workout
func (ws *WorkoutService) LogSet(userID, workoutID, sessionExerciseID uint, reps *int, weight *float64, durationSeconds *int, distanceMeters *float64, rpe *int) (*models.ExerciseSet, error) {
	if _, err := ws.findOwnedSessionExercise(userID, workoutID, sessionExerciseID); err != nil {
		return nil, err
	}

	// Validate that at least one metric is provided
	if reps == nil && weight == nil && durationSeconds == nil && distanceMeters == nil {
		return nil, newError(ErrInvalidInput, "at least one set metric (reps, weight, duration, or distance) must be provided")
	}

	// Get next set number
	var maxSetNumber int
	ws.db.Model(&models.ExerciseSet{}).Where("session_exercise_id = ?", sessionExerciseID).Select("COALESCE(MAX(set_number), 0)").Scan(&maxSetNumber)
	setNumber := maxSetNumber + 1

	// Create exercise set
	exerciseSet := models.ExerciseSet{
		SessionExerciseID: sessionExerciseID,
		SetNumber:         setNumber,
		Reps:              reps,
		Weight:            weight,
		DurationSeconds:   durationSeconds,
		DistanceMeters:    distanceMeters,
		RPE:               rpe,
		CompletedAt:       time.Now(),
	}

	if err := ws.db.Create(&exerciseSet).Error; err != nil {
		return nil, err
	}

	return &exerciseSet, nil
}

// UpdateSet updates a logged set
func (ws *WorkoutService) UpdateSet(userID, workoutID, setID uint, reps *int, weight *float64, durationSeconds *int, distanceMeters *float64, rpe *int) (*models.ExerciseSet, error) {
	exerciseSet, err := ws.findOwnedSet(userID, workoutID, setID)
	if err != nil {
		return nil, err
	}

	// Update fields if provided
	if reps != nil {
		exerciseSet.Reps = reps
	}

	if weight != nil {
		exerciseSet.Weight = weight
	}

	if durationSeconds != nil {
		exerciseSet.DurationSeconds = durationSeconds
	}

	if distanceMeters != nil {
		exerciseSet.DistanceMeters = distanceMeters
	}

	if rpe != nil {
		exerciseSet.RPE = rpe
	}

	// Save updates
	err = ws.db.Save(&exerciseSet).Error
	if err != nil {
		return nil, err
	}

	return &exerciseSet, nil
}

// DeleteSet removes a logged set
func (ws *WorkoutService) DeleteSet(userID, workoutID, setID uint) error {
	exerciseSet, err := ws.findOwnedSet(userID, workoutID, setID)
	if err != nil {
		return err
	}

	// Delete the set
	return ws.db.Delete(&exerciseSet).Error
}
