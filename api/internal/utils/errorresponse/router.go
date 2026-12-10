package errorresponse

import (
	"bufio"
	"context"
	"encoding/json"
	"errors"
	"net"
	"net/http"
	"strings"

	"github.com/zeromicro/go-zero/rest/enum"
	"github.com/zeromicro/go-zero/rest/httpx"
	"google.golang.org/grpc/codes"
)

const (
	badRequestKey       = "common.badRequest"
	routeNotFoundKey    = "common.routeNotFound"
	methodNotAllowedKey = "common.methodNotAllowed"
	requestTooLargeKey  = "common.requestTooLarge"
	serviceBusyKey      = "common.serviceBusy"
	jsonContentType     = "application/json; charset=utf-8"
)

type frameworkError struct {
	code       codes.Code
	messageKey string
}

var frameworkErrors = map[int]frameworkError{
	http.StatusBadRequest:            {codes.InvalidArgument, badRequestKey},
	http.StatusNotFound:              {codes.NotFound, routeNotFoundKey},
	http.StatusMethodNotAllowed:      {codes.Unimplemented, methodNotAllowedKey},
	http.StatusRequestEntityTooLarge: {codes.InvalidArgument, requestTooLargeKey},
	http.StatusServiceUnavailable:    {codes.Unavailable, serviceBusyKey},
}

type unifiedRouter struct {
	httpx.Router
	translator Translator
}

// NewRouter 包裝 router，將框架直接寫出的錯誤回應（路由不存在、逾時、panic 等）改為統一格式。
// 應用程式自行寫出的 JSON 回應不受影響。
func NewRouter(inner httpx.Router, translator Translator) httpx.Router {
	return &unifiedRouter{Router: inner, translator: translator}
}

func (r *unifiedRouter) ServeHTTP(w http.ResponseWriter, request *http.Request) {
	r.Router.ServeHTTP(&responseWriter{ResponseWriter: w, request: request, translator: r.translator}, request)
}

type responseWriter struct {
	http.ResponseWriter
	request     *http.Request
	translator  Translator
	wroteHeader bool
	replaced    bool
}

func (w *responseWriter) WriteHeader(status int) {
	if w.wroteHeader {
		return
	}
	w.wroteHeader = true

	if status < http.StatusBadRequest || strings.HasPrefix(w.Header().Get(httpx.ContentType), "application/json") {
		w.ResponseWriter.WriteHeader(status)
		return
	}

	w.replaced = true
	w.writeUnifiedBody(status)
}

func (w *responseWriter) Write(content []byte) (int, error) {
	if !w.wroteHeader {
		w.WriteHeader(http.StatusOK)
	}
	if w.replaced {
		return len(content), nil
	}
	return w.ResponseWriter.Write(content)
}

func (w *responseWriter) writeUnifiedBody(status int) {
	failure, ok := frameworkErrors[status]
	if !ok {
		failure = frameworkError{codes.Internal, systemErrorKey}
	}

	// 框架層在語系中介層之外，需自行取得語系
	ctx := context.WithValue(w.request.Context(), enum.I18nCtxKey, w.request.Header.Get("Accept-Language"))
	content, err := json.Marshal(Body{Code: int(failure.code), Msg: translate(ctx, w.translator, failure.messageKey)})
	if err != nil {
		w.ResponseWriter.WriteHeader(status)
		return
	}

	w.Header().Set(httpx.ContentType, jsonContentType)
	w.Header().Del("Content-Length")
	w.ResponseWriter.WriteHeader(status)
	if w.request.Method != http.MethodHead {
		_, _ = w.ResponseWriter.Write(content)
	}
}

func (w *responseWriter) Flush() {
	if flusher, ok := w.ResponseWriter.(http.Flusher); ok {
		flusher.Flush()
	}
}

func (w *responseWriter) Hijack() (net.Conn, *bufio.ReadWriter, error) {
	if hijacker, ok := w.ResponseWriter.(http.Hijacker); ok {
		return hijacker.Hijack()
	}
	return nil, nil, errors.New("server does not support hijacking")
}
