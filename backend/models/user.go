package models

// User is a OneFit account. Firebase handles sign-in; FirebaseUID links the
// Firebase user to this row.
type User struct {
	Base
	FirebaseUID string `gorm:"uniqueIndex;not null"`
	Email       string `gorm:"uniqueIndex;not null"`
	Name        string
	Height      float64
	Weight      float64
	Goals       string `gorm:"type:text"`
	Settings    string `gorm:"type:text"`
}
