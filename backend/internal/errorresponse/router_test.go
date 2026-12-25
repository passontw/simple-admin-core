package errorresponse

import (
	"context"
	"io"
	"net"
	"net/http"
	"strconv"
	"strings"
	"testing"
	"time"

	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/rest"
	"github.com/zeromicro/go-zero/rest/enum"
	"github.com/zeromicro/go-zero/rest/httpx"
	"github.com/zeromicro/go-zero/rest/router"
)

func startServer(t *testing.T, translator Translator) string {
	t.Helper()
	logx.Disable()

	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	port := listener.Addr().(*net.TCPAddr).Port
	listener.Close()

	conf := rest.RestConf{Host: "127.0.0.1", Port: port, Timeout: 100, MaxBytes: 16}
	conf.Middlewares.Recover = true
	conf.Middlewares.Timeout = true
	conf.Middlewares.MaxBytes = true

	server := rest.MustNewServer(conf,
		rest.WithRouter(NewRouter(router.NewRouter(), translator)),
		rest.WithCors("*"))
	server.AddRoutes([]rest.Route{
		{Method: http.MethodGet, Path: "/ok", Handler: func(w http.ResponseWriter, _ *http.Request) {
			_, _ = w.Write([]byte("fine"))
		}},
		{Method: http.MethodGet, Path: "/panic", Handler: func(http.ResponseWriter, *http.Request) {
			panic("secret detail")
		}},
		{Method: http.MethodGet, Path: "/slow", Handler: func(_ http.ResponseWriter, r *http.Request) {
			select {
			case <-r.Context().Done():
			case <-time.After(time.Second):
			}
		}},
		{Method: http.MethodPost, Path: "/upload", Handler: func(http.ResponseWriter, *http.Request) {}},
	})
	go server.Start()
	t.Cleanup(server.Stop)

	address := "127.0.0.1:" + strconv.Itoa(port)
	for range 100 {
		if conn, err := net.Dial("tcp", address); err == nil {
			conn.Close()
			return "http://" + address
		}
		time.Sleep(10 * time.Millisecond)
	}
	t.Fatal("server did not start")
	return ""
}

func TestRouterUnifiesFrameworkResponses(t *testing.T) {
	// 與正式啟動相同：逾時會經由全域 error handler 寫出
	httpx.SetErrorHandlerCtx(NewErrorHandler(echoTranslator{}))
	t.Cleanup(func() { httpx.SetErrorHandlerCtx(nil) })
	baseURL := startServer(t, echoTranslator{})

	cases := []struct {
		name       string
		method     string
		path       string
		body       string
		wantStatus int
		wantBody   string
	}{
		{"success untouched", http.MethodGet, "/ok", "", http.StatusOK, "fine"},
		{"unknown route", http.MethodGet, "/missing", "", http.StatusNotFound, `{"code":5,"msg":"common.routeNotFound"}`},
		{"panic", http.MethodGet, "/panic", "", http.StatusInternalServerError, `{"code":13,"msg":"common.systemError"}`},
		{"timeout", http.MethodGet, "/slow", "", http.StatusServiceUnavailable, `{"code":14,"msg":"common.serviceBusy"}`},
		{"body too large", http.MethodPost, "/upload", strings.Repeat("x", 64), http.StatusRequestEntityTooLarge, `{"code":3,"msg":"common.requestTooLarge"}`},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			request, err := http.NewRequest(tc.method, baseURL+tc.path, strings.NewReader(tc.body))
			if err != nil {
				t.Fatal(err)
			}
			response, err := http.DefaultClient.Do(request)
			if err != nil {
				t.Fatal(err)
			}
			defer response.Body.Close()
			got, _ := io.ReadAll(response.Body)

			if response.StatusCode != tc.wantStatus {
				t.Errorf("status = %d, want %d", response.StatusCode, tc.wantStatus)
			}
			if string(got) != tc.wantBody {
				t.Errorf("body = %q, want %q", got, tc.wantBody)
			}
		})
	}
}

type languageTranslator struct{}

func (languageTranslator) Trans(ctx context.Context, msgId string) string {
	language, _ := ctx.Value(enum.I18nCtxKey).(string)
	return language + ":" + msgId
}

// 框架層錯誤發生在語系中介層之前，仍須依 Accept-Language 回應。
func TestFrameworkErrorsFollowAcceptLanguage(t *testing.T) {
	httpx.SetErrorHandlerCtx(NewErrorHandler(languageTranslator{}))
	t.Cleanup(func() { httpx.SetErrorHandlerCtx(nil) })
	baseURL := startServer(t, languageTranslator{})

	for path, want := range map[string]string{
		"/slow":    "en:common.serviceBusy",
		"/panic":   "en:common.systemError",
		"/missing": "en:common.routeNotFound",
	} {
		request, err := http.NewRequest(http.MethodGet, baseURL+path, nil)
		if err != nil {
			t.Fatal(err)
		}
		request.Header.Set("Accept-Language", "en")
		response, err := http.DefaultClient.Do(request)
		if err != nil {
			t.Fatal(err)
		}
		body, _ := io.ReadAll(response.Body)
		response.Body.Close()

		if !strings.Contains(string(body), want) {
			t.Errorf("%s: body = %q, want message %q", path, body, want)
		}
	}
}
