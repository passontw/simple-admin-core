package config

import (
	"strings"
	"testing"
)

func TestValidateAccessSecretRejectsShortSecret(t *testing.T) {
	for _, secret := range []string{"", strings.Repeat("s", MinAccessSecretLength-1)} {
		err := ValidateAccessSecret(secret)
		if err == nil {
			t.Fatalf("secret of length %d: want error, got nil", len(secret))
		}
		if secret != "" && strings.Contains(err.Error(), secret) {
			t.Fatal("error message must not contain the secret")
		}
	}
}

func TestValidateAccessSecretAcceptsMinimumLength(t *testing.T) {
	if err := ValidateAccessSecret(strings.Repeat("s", MinAccessSecretLength)); err != nil {
		t.Fatalf("want nil, got %v", err)
	}
}
