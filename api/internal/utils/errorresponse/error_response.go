// Package errorresponse 將所有錯誤轉成統一的 {code, msg} 回應與對應的 HTTP 狀態碼。
package errorresponse

import (
	"context"
	"errors"
	"net/http"

	"github.com/zeromicro/go-zero/core/errorx"
	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/rest/enum"
	"github.com/zeromicro/go-zero/rest/handler"
	"github.com/zeromicro/go-zero/rest/httpx"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

const (
	systemErrorKey  = "common.systemError"
	unavailableKey  = "common.serviceUnavailable"
	unauthorizedKey = "common.unauthorized"
	forbiddenKey    = "common.permissionDeny"
	defaultLanguage = "zh"
)

// Body 為錯誤回應內容，Code 使用 gRPC 狀態碼的數值。
type Body struct {
	Code int    `json:"code"`
	Msg  string `json:"msg"`
}

// Translator 依 context 的語系翻譯訊息代碼。
type Translator interface {
	Trans(ctx context.Context, msgId string) string
}

var httpStatuses = map[codes.Code]int{
	codes.InvalidArgument:    http.StatusBadRequest,
	codes.OutOfRange:         http.StatusBadRequest,
	codes.Unauthenticated:    http.StatusUnauthorized,
	codes.PermissionDenied:   http.StatusForbidden,
	codes.NotFound:           http.StatusNotFound,
	codes.AlreadyExists:      http.StatusConflict,
	codes.FailedPrecondition: http.StatusConflict,
	codes.Aborted:            http.StatusConflict,
	codes.ResourceExhausted:  http.StatusTooManyRequests,
	codes.Unavailable:        http.StatusServiceUnavailable,
}

var codesByHTTPStatus = map[int]codes.Code{
	http.StatusBadRequest:         codes.InvalidArgument,
	http.StatusUnauthorized:       codes.Unauthenticated,
	http.StatusForbidden:          codes.PermissionDenied,
	http.StatusNotFound:           codes.NotFound,
	http.StatusConflict:           codes.Aborted,
	http.StatusTooManyRequests:    codes.ResourceExhausted,
	http.StatusServiceUnavailable: codes.Unavailable,
}

// NewErrorHandler 供 httpx.SetErrorHandlerCtx 使用。
func NewErrorHandler(translator Translator) func(context.Context, error) (int, any) {
	return func(ctx context.Context, err error) (int, any) {
		httpStatus, body := classify(err)

		switch {
		case httpStatus >= http.StatusInternalServerError:
			// 系統錯誤的原始訊息只寫入日誌，避免洩漏內部資訊
			logx.WithContext(ctx).Errorw("request failed", logx.Field("detail", err.Error()))
			key := defaultMessageKey(httpStatus)
			if errors.Is(err, context.DeadlineExceeded) {
				key = serviceBusyKey
			}
			body.Msg = translate(ctx, translator, key)
		case body.Msg == "":
			body.Msg = translate(ctx, translator, defaultMessageKey(httpStatus))
		}

		return httpStatus, body
	}
}

// NewUnauthorizedCallback 讓 JWT 驗證失敗也回傳統一格式。
func NewUnauthorizedCallback(translator Translator) handler.UnauthorizedCallback {
	return func(w http.ResponseWriter, r *http.Request, _ error) {
		httpx.WriteJsonCtx(r.Context(), w, http.StatusUnauthorized, Body{
			Code: int(codes.Unauthenticated),
			Msg:  translate(r.Context(), translator, unauthorizedKey),
		})
	}
}

func classify(err error) (int, Body) {
	// 框架的逾時中介層以 context 錯誤呼叫 error handler
	if errors.Is(err, context.DeadlineExceeded) {
		return http.StatusServiceUnavailable, Body{Code: int(codes.Unavailable)}
	}

	if grpcStatus, ok := status.FromError(err); ok {
		return statusOf(grpcStatus.Code()), Body{Code: int(grpcStatus.Code()), Msg: grpcStatus.Message()}
	}

	var codeErr *errorx.CodeError
	if errors.As(err, &codeErr) {
		return statusOf(codes.Code(codeErr.Code)), Body{Code: codeErr.Code, Msg: codeErr.Msg}
	}

	var apiErr *errorx.ApiError
	if errors.As(err, &apiErr) {
		code, ok := codesByHTTPStatus[apiErr.Code]
		if !ok {
			code = codes.Internal
		}
		return apiErr.Code, Body{Code: int(code), Msg: apiErr.Msg}
	}

	// 其餘未分類的錯誤只來自請求解析；邏輯層錯誤已由 TransError 轉型
	return http.StatusBadRequest, Body{Code: int(codes.InvalidArgument), Msg: err.Error()}
}

func statusOf(code codes.Code) int {
	if httpStatus, ok := httpStatuses[code]; ok {
		return httpStatus
	}
	return http.StatusInternalServerError
}

func defaultMessageKey(httpStatus int) string {
	switch httpStatus {
	case http.StatusUnauthorized:
		return unauthorizedKey
	case http.StatusForbidden:
		return forbiddenKey
	case http.StatusServiceUnavailable:
		return unavailableKey
	default:
		return systemErrorKey
	}
}

// translate 在缺少語系時使用預設語系，Translator 需要 context 內有語系值。
func translate(ctx context.Context, translator Translator, key string) string {
	if _, ok := ctx.Value(enum.I18nCtxKey).(string); !ok {
		ctx = context.WithValue(ctx, enum.I18nCtxKey, defaultLanguage)
	}
	return translator.Trans(ctx, key)
}
