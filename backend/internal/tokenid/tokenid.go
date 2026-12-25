// Package tokenid 產生 JWT 的唯一識別（jti），確保同一秒內重複登入也不會得到相同的 token。
package tokenid

import (
	"crypto/rand"
	"encoding/base64"
	"encoding/hex"
	"strings"
)

// New 回傳 128 位元的隨機十六進位字串。
func New() string {
	buf := make([]byte, 16)
	if _, err := rand.Read(buf); err != nil {
		panic(err)
	}

	return hex.EncodeToString(buf)
}

// Canonical 回傳簽章段重新編碼後的標準 token。
// HS256 簽章的 base64url 最後一個字元有未使用的位元，改動它仍能通過驗章；
// 黑名單以標準形式為鍵，變體 token 才無法繞過。
func Canonical(token string) string {
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return token
	}

	signature, err := base64.RawURLEncoding.DecodeString(parts[2])
	if err != nil {
		return token
	}
	parts[2] = base64.RawURLEncoding.EncodeToString(signature)

	return strings.Join(parts, ".")
}
