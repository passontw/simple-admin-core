// Package messages 提供基礎 API 的錯誤訊息翻譯（固定繁體中文），不依賴 i18n 檔案。
package messages

import "context"

var zh = map[string]string{
	"common.systemError":        "系統發生錯誤",
	"common.unauthorized":       "未登入或登入已失效",
	"common.permissionDeny":     "使用者無權限存取此介面",
	"common.serviceUnavailable": "服務不可用，請檢查服務是否已啟用",
	"common.badRequest":         "請求格式錯誤",
	"common.routeNotFound":      "找不到此介面",
	"common.methodNotAllowed":   "不支援的請求方法",
	"common.requestTooLarge":    "請求內容過大",
	"common.serviceBusy":        "系統忙碌中，請稍後再試",
	"common.success":            "成功",
}

// Translator 實作 errorresponse.Translator，找不到訊息時回傳原訊息代碼。
type Translator struct{}

// Trans 回傳訊息代碼對應的繁體中文訊息。
func (Translator) Trans(_ context.Context, msgId string) string {
	if message, ok := zh[msgId]; ok {
		return message
	}

	return msgId
}
