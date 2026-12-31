package swaggerui

import (
	"encoding/json"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestSpecHandler_ReplacesVersion(t *testing.T) {
	spec := []byte(`{"info":{"title":"x","version":"v1.0"},"paths":{}}`)
	h := SpecHandler(spec, func() string { return "v2.3.4" })

	w := httptest.NewRecorder()
	h(w, httptest.NewRequest("GET", "/swagger/doc.json", nil))

	var doc map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &doc); err != nil {
		t.Fatalf("response is not valid JSON: %v", err)
	}
	info, ok := doc["info"].(map[string]any)
	if !ok {
		t.Fatalf("missing info object: %v", doc)
	}
	if info["version"] != "v2.3.4" {
		t.Fatalf("expected version v2.3.4, got %v", info["version"])
	}
	if info["title"] != "x" {
		t.Fatalf("expected title to be preserved, got %v", info["title"])
	}
}

func TestPageHandler_EmbedsSpecURL(t *testing.T) {
	h := PageHandler("web-api", "/swagger/doc.json")

	w := httptest.NewRecorder()
	h(w, httptest.NewRequest("GET", "/swagger", nil))

	body := w.Body.String()
	if !strings.Contains(body, "/swagger/doc.json") {
		t.Fatalf("page does not reference spec URL: %s", body)
	}
	if !strings.Contains(body, "web-api") {
		t.Fatalf("page does not reference title: %s", body)
	}
}
