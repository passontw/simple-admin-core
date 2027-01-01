// Package metrics 提供 Prometheus 監控指標的共用工具，供未使用 go-zero RestConf/RpcServerConf 的服務
// （例如 ws）曝露 /metrics；api、web-api、app-api、rpc 已透過 go-zero fork（simple-admin-tools）的
// DevServer 內建曝露，不需要使用本模組。
package metrics

import (
	"net/http"
	"net/http/pprof"

	"github.com/prometheus/client_golang/prometheus/promhttp"
)

// Handler 回傳 Prometheus exposition 格式的 /metrics handler。
func Handler() http.Handler {
	return promhttp.Handler()
}

// RegisterPprofRoutes 在 mux 上註冊 net/http/pprof 的除錯路由。僅在除錯模式下呼叫，
// 因為這些路由會洩漏執行中程式的記憶體、goroutine 等內部狀態。
func RegisterPprofRoutes(mux *http.ServeMux) {
	mux.HandleFunc("/debug/pprof/", pprof.Index)
	mux.HandleFunc("/debug/pprof/cmdline", pprof.Cmdline)
	mux.HandleFunc("/debug/pprof/profile", pprof.Profile)
	mux.HandleFunc("/debug/pprof/symbol", pprof.Symbol)
	mux.HandleFunc("/debug/pprof/trace", pprof.Trace)
}
