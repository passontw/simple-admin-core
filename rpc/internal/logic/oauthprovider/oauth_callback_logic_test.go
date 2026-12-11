package oauthprovider

import (
	"errors"
	"net/url"
	"strings"
	"testing"
)

func TestErrorWithoutURLDropsAccessToken(t *testing.T) {
	const accessToken = "S2aFakeAccessToken"
	err := &url.Error{
		Op:  "Get",
		URL: "https://provider.example/userinfo?access_token=" + accessToken,
		Err: errors.New("connection refused"),
	}

	got := errorWithoutURL(err).Error()

	if strings.Contains(got, accessToken) {
		t.Fatalf("error message contains the access token: %s", got)
	}
	if got != "connection refused" {
		t.Fatalf("got %q, want the underlying error", got)
	}
}

func TestErrorWithoutURLKeepsOtherErrors(t *testing.T) {
	err := errors.New("unexpected")

	if got := errorWithoutURL(err); got != err {
		t.Fatalf("got %v, want the original error", got)
	}
}
