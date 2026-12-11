package logsanitizer

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"net/http/httputil"
	"strings"
	"testing"

	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/rest/handler"
)

const (
	fakePassword = "S2aFakePassw0rd-9f3c"
	fakeJWT      = "eyJhbGciOiJIUzI1NiJ9.eyJzMmEiOiJmYWtlIn0.S2aFakeSignature"
	requestBody  = `{"username":"alice","password":"` + fakePassword + `"}`
)

func newRequest(t *testing.T) *http.Request {
	t.Helper()

	r := httptest.NewRequest(http.MethodPost, "/core/user/create?page=1", strings.NewReader(requestBody))
	r.Header.Set("Authorization", "Bearer "+fakeJWT)
	r.Header.Set("Content-Type", "application/json")

	return r
}

func dumpOf(t *testing.T, r *http.Request) string {
	t.Helper()

	dump, err := httputil.DumpRequest(r, true)
	if err != nil {
		t.Fatalf("dump request: %v", err)
	}

	return string(dump)
}

func assertSanitized(t *testing.T, got string) {
	t.Helper()

	for _, secret := range []string{fakePassword, fakeJWT, "Authorization"} {
		if strings.Contains(got, secret) {
			t.Fatalf("log still contains %q:\n%s", secret, got)
		}
	}
	if !strings.Contains(got, "POST /core/user/create?page=1 HTTP/1.1") {
		t.Fatalf("log lost the request line:\n%s", got)
	}
}

func TestStripRequestDumpKeepsOnlyRequestLine(t *testing.T) {
	dump := dumpOf(t, newRequest(t))

	tests := []struct {
		name    string
		message string
		want    string
	}{
		{
			name:    "loghandler brief on 5xx",
			message: "[HTTP] 500 - POST /core/user/create?page=1 - 192.0.2.1 - curl\n" + dump + "\ncollected",
			want:    "[HTTP] 500 - POST /core/user/create?page=1 - 192.0.2.1 - curl\nPOST /core/user/create?page=1 HTTP/1.1" + omittedNotice,
		},
		{
			name:    "authhandler on 401",
			message: "authorize failed: token is malformed\n=> " + dump,
			want:    "authorize failed: token is malformed\n=> POST /core/user/create?page=1 HTTP/1.1" + omittedNotice,
		},
		{
			name:    "request line without trailing newline",
			message: "=> GET /core/init/database HTTP/2.0",
			want:    "=> GET /core/init/database HTTP/2.0" + omittedNotice,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := StripRequestDump(tt.message); got != tt.want {
				t.Fatalf("got:\n%q\nwant:\n%q", got, tt.want)
			}
		})
	}
}

func TestStripRequestDumpLeavesOtherMessages(t *testing.T) {
	for _, message := range []string{
		"[HTTP] 200 - POST /core/user/create - 192.0.2.1 - curl",
		"fail - core-rpc/core.Core/createUser - rpc error: code = Unavailable",
		"",
	} {
		if got := StripRequestDump(message); got != message {
			t.Fatalf("got %q, want unchanged %q", got, message)
		}
	}
}

func TestWrapSanitizesEveryLevel(t *testing.T) {
	message := "prefix\n" + dumpOf(t, newRequest(t))
	writes := map[string]func(logx.Writer){
		"Alert":  func(w logx.Writer) { w.Alert(message) },
		"Debug":  func(w logx.Writer) { w.Debug(message) },
		"Error":  func(w logx.Writer) { w.Error(message) },
		"Info":   func(w logx.Writer) { w.Info(message) },
		"Severe": func(w logx.Writer) { w.Severe(message) },
		"Slow":   func(w logx.Writer) { w.Slow(message) },
		"Stack":  func(w logx.Writer) { w.Stack(message) },
		"Stat":   func(w logx.Writer) { w.Stat(message) },
	}

	for level, write := range writes {
		t.Run(level, func(t *testing.T) {
			var buf bytes.Buffer
			write(Wrap(logx.NewWriter(&buf)))

			assertSanitized(t, buf.String())
		})
	}
}

// 以框架實際的 loghandler 與 authhandler 產生日誌，確認經過包裝的 writer 不會留下密碼與 JWT。
func TestWrapSanitizesFrameworkRequestDumps(t *testing.T) {
	failing := http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusInternalServerError)
	})
	unreachable := http.HandlerFunc(func(http.ResponseWriter, *http.Request) {
		t.Fatal("handler must not run for an invalid JWT")
	})

	tests := map[string]http.Handler{
		"loghandler 5xx":          handler.LogHandler(failing),
		"detailed loghandler 5xx": handler.DetailedLogHandler(failing),
		"authhandler 401":         handler.Authorize("0123456789abcdef0123456789abcdef")(unreachable),
	}

	for name, h := range tests {
		t.Run(name, func(t *testing.T) {
			buf := captureLogs(t)

			h.ServeHTTP(httptest.NewRecorder(), newRequest(t))

			assertSanitized(t, buf.String())
		})
	}
}

func captureLogs(t *testing.T) *bytes.Buffer {
	t.Helper()

	var buf bytes.Buffer
	prev := logx.Reset()
	logx.SetWriter(Wrap(logx.NewWriter(&buf)))
	t.Cleanup(func() {
		logx.Reset()
		logx.SetWriter(prev)
	})

	return &buf
}
