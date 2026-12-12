package utils

import (
	"context"
	"errors"
	"fmt"
	"log"
	"os"

	firebase "firebase.google.com/go/v4"
	"firebase.google.com/go/v4/auth"
	"google.golang.org/api/option"
)

var authClient *auth.Client

var errFirebaseNotInitialized = errors.New("firebase not initialized")

// InitFirebase initializes the Firebase Admin SDK
func InitFirebase() error {
	ctx := context.Background()

	// Initialize Firebase Admin SDK
	serviceAccountKey := os.Getenv("FIREBASE_CREDENTIALS_PATH")
	if serviceAccountKey == "" {
		serviceAccountKey = "serviceAccountKey.json" // fallback
	}
	opt := option.WithCredentialsFile(serviceAccountKey)

	app, err := firebase.NewApp(ctx, nil, opt)
	if err != nil {
		return fmt.Errorf("error initializing firebase app: %w", err)
	}

	client, err := app.Auth(ctx)
	if err != nil {
		return fmt.Errorf("error getting firebase auth client: %w", err)
	}

	authClient = client
	log.Println("✅ Firebase initialized successfully")
	return nil
}

// VerifyFirebaseToken validates a Firebase ID token and returns the user info
func VerifyFirebaseToken(idToken string) (*auth.Token, error) {
	ctx := context.Background()

	if authClient == nil {
		return nil, errFirebaseNotInitialized
	}

	token, err := authClient.VerifyIDToken(ctx, idToken)
	if err != nil {
		return nil, fmt.Errorf("error verifying ID token: %w", err)
	}

	return token, nil
}
