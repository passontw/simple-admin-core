package messages

import (
	"context"
	"testing"
)

func TestTrans(t *testing.T) {
	var translator Translator
	if got := translator.Trans(context.Background(), "common.routeNotFound"); got != "找不到此介面" {
		t.Errorf("got %q", got)
	}
	if got := translator.Trans(context.Background(), "unknown.key"); got != "unknown.key" {
		t.Errorf("unknown key should echo, got %q", got)
	}
}
