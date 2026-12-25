// Package tokenid 產生 JWT 的唯一識別（jti），確保同一秒內重複登入也不會得到相同的 token。
package tokenid

import (
	"crypto/rand"
	"encoding/hex"
)

// New 回傳 128 位元的隨機十六進位字串。
func New() string {
	buf := make([]byte, 16)
	if _, err := rand.Read(buf); err != nil {
		panic(err)
	}

	return hex.EncodeToString(buf)
}
