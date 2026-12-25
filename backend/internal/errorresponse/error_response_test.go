package errorresponse

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/zeromicro/go-zero/core/errorx"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

type echoTranslator struct{}

func (echoTranslator) Trans(_ context.Context, msgId string) string { return msgId }

func TestErrorHandler(t *testing.T) {
	cases := []struct {
		name       string
		err        error
		wantStatus int
		wantBody   Body
	}{
		{"rpc invalid argument", status.Error(codes.InvalidArgument, "bad"), http.StatusBadRequest, Body{3, "bad"}},
		{"rpc not found", status.Error(codes.NotFound, "missing"), http.StatusNotFound, Body{5, "missing"}},
		{"rpc already exists", status.Error(codes.AlreadyExists, "dup"), http.StatusConflict, Body{6, "dup"}},
		{"rpc unauthenticated", status.Error(codes.Unauthenticated, "who"), http.StatusUnauthorized, Body{16, "who"}},
		{"rpc resource exhausted", status.Error(codes.ResourceExhausted, "slow"), http.StatusTooManyRequests, Body{8, "slow"}},
		{"rpc internal hides detail", status.Error(codes.Internal, "pq: secret"), http.StatusInternalServerError, Body{13, systemErrorKey}},
		{"rpc transport hides detail", status.Error(codes.Unavailable, "dial tcp 10.0.0.1"), http.StatusServiceUnavailable, Body{14, unavailableKey}},
		{"rpc unknown hides detail", status.Error(codes.Unknown, "boom"), http.StatusInternalServerError, Body{2, systemErrorKey}},
		{"code error aborted", errorx.NewCodeAbortedError("closed"), http.StatusConflict, Body{10, "closed"}},
		{"code error permission denied", errorx.NewCodeError(7, "no"), http.StatusForbidden, Body{7, "no"}},
		{"api error keeps status", errorx.NewApiBadRequestError("empty"), http.StatusBadRequest, Body{3, "empty"}},
		{"api forbidden without message", errorx.NewApiErrorWithoutMsg(http.StatusForbidden), http.StatusForbidden, Body{7, forbiddenKey}},
		{"api unauthorized without message", errorx.NewApiErrorWithoutMsg(http.StatusUnauthorized), http.StatusUnauthorized, Body{16, unauthorizedKey}},
		{"api internal hides detail", errorx.NewApiInternalError("redis: dial tcp"), http.StatusInternalServerError, Body{13, systemErrorKey}},
		{"parse error", errors.New("field is not set"), http.StatusBadRequest, Body{3, "field is not set"}},
	}

	handle := NewErrorHandler(echoTranslator{})

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			gotStatus, gotBody := handle(context.Background(), tc.err)

			if gotStatus != tc.wantStatus {
				t.Errorf("status = %d, want %d", gotStatus, tc.wantStatus)
			}
			if gotBody != tc.wantBody {
				t.Errorf("body = %+v, want %+v", gotBody, tc.wantBody)
			}
		})
	}
}

func TestUnauthorizedCallback(t *testing.T) {
	recorder := httptest.NewRecorder()
	request := httptest.NewRequest(http.MethodGet, "/user/info", nil)

	NewUnauthorizedCallback(echoTranslator{})(recorder, request, errors.New("token expired"))

	if recorder.Code != http.StatusUnauthorized {
		t.Errorf("status = %d, want %d", recorder.Code, http.StatusUnauthorized)
	}
	want := `{"code":16,"msg":"` + unauthorizedKey + `"}`
	if got := recorder.Body.String(); got != want {
		t.Errorf("body = %s, want %s", got, want)
	}
}
