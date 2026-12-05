package models

import (
	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

// SetupDB opens onefit.db in the working directory and migrates it. It panics
// if either step fails.
func SetupDB() *gorm.DB {
	db, err := gorm.Open(sqlite.Open("onefit.db"), &gorm.Config{})
	if err != nil {
		panic("Failed to connect database: " + err.Error())
	}

	if err := Migrate(db); err != nil {
		panic("Failed to migrate database: " + err.Error())
	}

	return db
}

// Migrate creates or updates the tables for every model.
func Migrate(db *gorm.DB) error {
	// exercises.name used to be globally unique; names are now unique per
	// user, checked in ExerciseService. AutoMigrate never drops indexes.
	if db.Migrator().HasIndex(&Exercise{}, "idx_exercises_name") {
		if err := db.Migrator().DropIndex(&Exercise{}, "idx_exercises_name"); err != nil {
			return err
		}
	}

	return db.AutoMigrate(
		&User{},
		&Meal{},
		&FastSession{},
		&WaterLog{},
		&Exercise{},
		&WorkoutTemplate{},
		&TemplateExercise{},
		&WorkoutSession{},
		&SessionExercise{},
		&ExerciseSet{},
	)
}
