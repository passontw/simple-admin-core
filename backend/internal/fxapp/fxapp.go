// Package fxapp 提供各後端服務共用的 fx 生命週期管理邏輯：以統一的方式設定 logger 預設值，
// 並以 fx.Lifecycle 包裝啟動與關閉，讓每個服務的 core.go 都用同一套管理方式。
package fxapp

import (
	"context"

	"go.uber.org/fx"

	"github.com/zeromicro/go-zero/core/logx"

	"github.com/suyuan32/simple-admin-core/internal/logsanitizer"
	"github.com/suyuan32/simple-admin-core/rpc/rpcauth"
)

// SetUpLogging 設定 logger，ServiceName 未指定時以 name 補上，與 service.ServiceConf.SetUp 的預設值一致。
func SetUpLogging(name string, log logx.LogConf) {
	if len(log.ServiceName) == 0 {
		log.ServiceName = name
	}
	logsanitizer.MustSetUp(log)
}

// RPCAuthToken 是呼叫 core rpc 的權杖，獨立型別避免 fx 依賴注入時與其他字串參數混淆。
type RPCAuthToken string

// LoadRPCAuthToken 從環境變數讀取 rpc 權杖，供 fx.Provide 注入給需要呼叫或驗證 core rpc 的服務。
func LoadRPCAuthToken() RPCAuthToken {
	token, err := rpcauth.TokenFromEnv()
	logx.Must(err)
	return RPCAuthToken(token)
}

// Hook 以 fx.Lifecycle 包裝一組啟動／關閉：OnStart 於背景執行 start（不阻塞 fx.App.Run() 回報啟動完成），
// OnStop 呼叫 stop，並轉交 fx 提供的 context（含 fx.StopTimeout 設定的逾時）。
func Hook(lc fx.Lifecycle, start func(), stop func(context.Context) error) {
	lc.Append(fx.Hook{
		OnStart: func(context.Context) error {
			go start()
			return nil
		},
		OnStop: stop,
	})
}
