// Package logsanitizer 包裝 logx 的 writer，移除日誌訊息中 HTTP request dump 的標頭與 body。
//
// go-zero rest 在回應 >=500（loghandler）、Verbose 模式（loghandler）與 JWT 驗證失敗（authhandler）時，
// 會以 httputil.DumpRequest 記錄完整請求，其中包含 Authorization 標頭與含密碼的 body。
// 這裡只保留 dump 的 request line，其後的標頭與 body 整段丟棄。
package logsanitizer

import (
	"errors"
	"regexp"

	"github.com/zeromicro/go-zero/core/logx"
)

// omittedNotice 取代被丟棄的標頭與 body，讓閱讀日誌的人知道內容被刻意移除。
const omittedNotice = "\n(request headers and body omitted)"

// requestLinePattern 對應 httputil.DumpRequest 的第一行，例如 "POST /core/user/create HTTP/1.1\r\n"。
// 不限定出現位置：誤判只會多截斷，不會留下標頭或 body。
var requestLinePattern = regexp.MustCompile(`(\S+ \S+ HTTP/\d+\.\d+)(?:\r?\n|$)`)

var errWriterNotInitialized = errors.New("log writer is not initialized")

// MustSetUp 依設定初始化 logx，並把 writer 換成清洗版本；失敗時結束程式。
//
// 必須在 rest.MustNewServer 之前呼叫：框架之後呼叫的 logx.SetUp 受 sync.Once 保護，不會再替換 writer。
func MustSetUp(c logx.LogConf) {
	logx.MustSetup(c)

	inner := logx.Reset()
	if inner == nil {
		logx.Must(errWriterNotInitialized)
	}

	logx.SetWriter(Wrap(inner))
}

// Wrap 回傳一個 writer，在交給 inner 之前移除每筆訊息中的 HTTP request dump 標頭與 body。所有等級都套用。
func Wrap(inner logx.Writer) logx.Writer {
	return sanitizingWriter{inner: inner}
}

// StripRequestDump 找到訊息中第一個 HTTP request line，保留到該行為止，其後內容全部丟棄。
// 訊息不含 request line 時原樣回傳。
func StripRequestDump(message string) string {
	loc := requestLinePattern.FindStringSubmatchIndex(message)
	if loc == nil {
		return message
	}

	requestLineEnd := loc[3]
	return message[:requestLineEnd] + omittedNotice
}

type sanitizingWriter struct {
	inner logx.Writer
}

func (w sanitizingWriter) Alert(v any) {
	w.inner.Alert(sanitize(v))
}

func (w sanitizingWriter) Close() error {
	return w.inner.Close()
}

func (w sanitizingWriter) Debug(v any, fields ...logx.LogField) {
	w.inner.Debug(sanitize(v), fields...)
}

func (w sanitizingWriter) Error(v any, fields ...logx.LogField) {
	w.inner.Error(sanitize(v), fields...)
}

func (w sanitizingWriter) Info(v any, fields ...logx.LogField) {
	w.inner.Info(sanitize(v), fields...)
}

func (w sanitizingWriter) Severe(v any) {
	w.inner.Severe(sanitize(v))
}

func (w sanitizingWriter) Slow(v any, fields ...logx.LogField) {
	w.inner.Slow(sanitize(v), fields...)
}

func (w sanitizingWriter) Stack(v any) {
	w.inner.Stack(sanitize(v))
}

func (w sanitizingWriter) Stat(v any, fields ...logx.LogField) {
	w.inner.Stat(sanitize(v), fields...)
}

// sanitize 只處理字串訊息；框架寫入 request dump 的位置都以字串傳入。
func sanitize(v any) any {
	message, ok := v.(string)
	if !ok {
		return v
	}

	return StripRequestDump(message)
}
