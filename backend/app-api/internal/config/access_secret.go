package config

import (
	"fmt"
	"unicode/utf8"

	"github.com/suyuan32/simple-admin-core/internal/constants"
)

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
