package fxapp

import (
	"strings"
	"testing"
)

func TestValidateAccessSecret(t *testing.T) {
	shortSecret := strings.Repeat("s", MinAccessSecretLength-1)
	if err := ValidateAccessSecret(shortSecret); err == nil {
		t.Fatalf("secret of length %d: want error, got nil", len(shortSecret))
	} else if strings.Contains(err.Error(), shortSecret) {
		t.Fatal("error message must not contain the secret")
	}

	if err := ValidateAccessSecret(strings.Repeat("s", MinAccessSecretLength)); err != nil {
		t.Fatalf("want nil, got %v", err)
	}
}
