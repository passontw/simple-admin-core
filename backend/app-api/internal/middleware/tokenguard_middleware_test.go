package middleware

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/zeromicro/go-zero/rest/httpx"

	"github.com/suyuan32/simple-admin-core/internal/errorresponse"
)

type fakeStore struct {
	revoked map[string]bool
	err     error
}

func (f *fakeStore) IsRevoked(_ context.Context, token string) (bool, error) {
	return f.revoked[token], f.err
}

func (f *fakeStore) Revoke(_ context.Context, token string, _ time.Duration) error {
	f.revoked[token] = true
	return nil
}

type stubTranslator struct{}

func (stubTranslator) Trans(_ context.Context, msgId string) string { return msgId }

func serve(t *testing.T, store *fakeStore, authHeader, roleClaim string) (*httptest.ResponseRecorder, string) {
	t.Helper()
	httpx.SetErrorHandlerCtx(errorresponse.NewErrorHandler(stubTranslator{}))

	var seenToken string
	next := func(w http.ResponseWriter, r *http.Request) {
		seenToken, _ = TokenFromCtx(r.Context())
		w.WriteHeader(http.StatusOK)
	}
	request := httptest.NewRequest(http.MethodGet, "/app/member/me", nil)
	request.Header.Set("Authorization", authHeader)
	request = request.WithContext(context.WithValue(request.Context(), "roleId", roleClaim))

	recorder := httptest.NewRecorder()
	NewTokenGuardMiddleware(store).Handle(next)(recorder, request)

	return recorder, seenToken
}

func TestTokenGuard(t *testing.T) {
	t.Run("有效 token 放行並帶入 context", func(t *testing.T) {
		recorder, seen := serve(t, &fakeStore{revoked: map[string]bool{}}, "Bearer abc", "003")
		if recorder.Code != http.StatusOK || seen != "abc" {
			t.Errorf("code=%d token=%q", recorder.Code, seen)
		}
	})
	t.Run("黑名單命中回 401", func(t *testing.T) {
		recorder, _ := serve(t, &fakeStore{revoked: map[string]bool{"abc": true}}, "Bearer abc", "003")
		if recorder.Code != http.StatusUnauthorized {
			t.Errorf("code=%d, want 401", recorder.Code)
		}
	})
	t.Run("非會員角色回 401", func(t *testing.T) {
		recorder, _ := serve(t, &fakeStore{revoked: map[string]bool{}}, "Bearer abc", "001")
		if recorder.Code != http.StatusUnauthorized {
			t.Errorf("code=%d, want 401", recorder.Code)
		}
	})
	t.Run("缺少 token 回 401", func(t *testing.T) {
		recorder, _ := serve(t, &fakeStore{revoked: map[string]bool{}}, "", "003")
		if recorder.Code != http.StatusUnauthorized {
			t.Errorf("code=%d, want 401", recorder.Code)
		}
	})
	t.Run("Redis 錯誤回 500 且不放行", func(t *testing.T) {
		recorder, seen := serve(t, &fakeStore{revoked: map[string]bool{}, err: errors.New("boom")}, "Bearer abc", "003")
		if recorder.Code != http.StatusInternalServerError || seen != "" {
			t.Errorf("code=%d token=%q", recorder.Code, seen)
		}
		if body := recorder.Body.String(); strings.Contains(body, "boom") {
			t.Errorf("回應不應包含原始錯誤: %s", body)
		}
	})
}
