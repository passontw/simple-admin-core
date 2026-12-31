// Package fxrpc 提供呼叫或伺服 core rpc 時共用的 fx 元件：權杖讀取、不記錄請求內容的方法清單。
// 只有 rpc、web-api、app-api 會用到；依賴 backend/rpc 下的產生碼，隨 backend/rpc 一併存在或移除。
package fxrpc

import (
	"github.com/zeromicro/go-zero/core/logx"
	"github.com/zeromicro/go-zero/zrpc"

	"github.com/suyuan32/simple-admin-core/rpc/rpcauth"
	"github.com/suyuan32/simple-admin-core/rpc/rpcmethod"
	"github.com/suyuan32/simple-admin-core/rpc/types/core"
)

// AuthToken 是呼叫 core rpc 的權杖，獨立型別避免 fx 依賴注入時與其他字串參數混淆。
type AuthToken string

// LoadAuthToken 從環境變數讀取 rpc 權杖，供 fx.Provide 注入給需要呼叫或驗證 core rpc 的服務。
func LoadAuthToken() AuthToken {
	token, err := rpcauth.TokenFromEnv()
	logx.Must(err)
	return AuthToken(token)
}

// MethodNames 回傳 core rpc 所有方法的完整名稱，供呼叫端設定不記錄請求內容的方法清單。
// 請求內含密碼、token 等敏感欄位，core rpc 的呼叫方與伺服端都不應記錄請求內容。
func MethodNames() []string {
	return rpcmethod.FullNames(&core.Core_ServiceDesc)
}

// SuppressClientLogging 關閉 zrpc client 對 core rpc 所有方法的請求內容紀錄。
func SuppressClientLogging() {
	for _, method := range MethodNames() {
		zrpc.DontLogClientContentForMethod(method)
	}
}
