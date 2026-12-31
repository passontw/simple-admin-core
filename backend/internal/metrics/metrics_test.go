package metrics

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestHandler_ServesPrometheusExposition(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/metrics", nil)
	rec := httptest.NewRecorder()

	Handler().ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d", rec.Code)
	}
	if ct := rec.Header().Get("Content-Type"); ct == "" {
		t.Fatal("expected a Content-Type header for the exposition format")
	}
}

func TestRegisterPprofRoutes_RegistersDebugEndpoints(t *testing.T) {
	mux := http.NewServeMux()
	RegisterPprofRoutes(mux)

	req := httptest.NewRequest(http.MethodGet, "/debug/pprof/", nil)
	rec := httptest.NewRecorder()

	mux.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected /debug/pprof/ to be registered and return 200, got %d", rec.Code)
	}
}
