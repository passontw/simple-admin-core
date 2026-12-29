// Package fxapp 提供各後端服務共用的 fx 生命週期管理邏輯：以統一的方式設定 logger 預設值，
// 並以 fx.Lifecycle 包裝啟動與關閉，讓每個服務的 core.go 都用同一套管理方式。
package fxapp

import (
	"context"
	"fmt"
	"unicode/utf8"

	"go.uber.org/fx"

	"github.com/zeromicro/go-zero/core/conf"
	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/zrpc"

	"github.com/suyuan32/simple-admin-core/internal/constants"
	"github.com/suyuan32/simple-admin-core/internal/logsanitizer"
	"github.com/suyuan32/simple-admin-core/rpc/rpcauth"
	"github.com/suyuan32/simple-admin-core/rpc/rpcmethod"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"
)

// SetUpLogging 設定 logger，ServiceName 未指定時以 name 補上，與 service.ServiceConf.SetUp 的預設值一致。
func SetUpLogging(name string, log logx.LogConf) {
	if len(log.ServiceName) == 0 {
		log.ServiceName = name
	}
	logsanitizer.MustSetUp(log)
}

// MustLoadConfig 從設定檔讀取設定（含環境變數覆寫），讀取失敗時中止程式。
// 供各服務的 fx.Provide loadConfig 共用，取代各自重複呼叫 conf.MustLoad。
func MustLoadConfig[T any](file string, c *T) {
	conf.MustLoad(file, c, conf.UseEnv())
}

// MinAccessSecretLength 是 JWT 簽章密鑰的最短字元數。
const MinAccessSecretLength = constants.MinAccessSecretLength

// ValidateAccessSecret 檢查 JWT 簽章密鑰（來自環境變數 JWT_ACCESS_SECRET）至少 MinAccessSecretLength 個字元。
// 錯誤訊息不含密鑰內容。
func ValidateAccessSecret(secret string) error {
	if utf8.RuneCountInString(secret) < MinAccessSecretLength {
		return fmt.Errorf("Auth.AccessSecret (environment variable JWT_ACCESS_SECRET) must be at least %d characters",
			MinAccessSecretLength)
	}

	return nil
}

// CoreRPCMethodNames 回傳 core rpc 所有方法的完整名稱，供呼叫端設定不記錄請求內容的方法清單。
// 請求內含密碼、token 等敏感欄位，core rpc 的呼叫方與伺服端都不應記錄請求內容。
func CoreRPCMethodNames() []string {
	return rpcmethod.FullNames(&core.Core_ServiceDesc)
}

// SuppressCoreRPCClientLogging 關閉 zrpc client 對 core rpc 所有方法的請求內容紀錄。
func SuppressCoreRPCClientLogging() {
	for _, method := range CoreRPCMethodNames() {
		zrpc.DontLogClientContentForMethod(method)
	}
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
