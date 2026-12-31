package config

import (
	"fmt"
	"path"
	"strings"
)

// Config 是 ws 服務設定。ws 不使用 go-zero rest，因此只有自己需要的欄位。
type Config struct {
	Host string `json:",default=0.0.0.0"`
	Port int
	// AllowedOrigins 為逗號分隔的來源 pattern（環境變數 WS_ALLOWED_ORIGINS），空值代表只允許同源。
	AllowedOrigins string `json:",optional"`
	// Dev 控制是否開啟 /debug/pprof 除錯介面（環境變數 DEV），正式環境應保持 false。
	Dev bool `json:",default=false"`
}

// Addr 回傳 HTTP 伺服器監聽位址。
func (c Config) Addr() string {
	return fmt.Sprintf("%s:%d", c.Host, c.Port)
}

// ParseAllowedOrigins 將逗號分隔的來源 pattern 轉成清單，忽略空白項目。
// 純萬用字元（例如 *）會被拒絕，不允許開放所有來源。
func ParseAllowedOrigins(raw string) ([]string, error) {
	var patterns []string
	for _, item := range strings.Split(raw, ",") {
		pattern := strings.TrimSpace(item)
		if pattern == "" {
			continue
		}
		if strings.Trim(pattern, "*") == "" {
			return nil, fmt.Errorf("WS_ALLOWED_ORIGINS must not contain the wildcard pattern %q", pattern)
		}
		if _, err := path.Match(pattern, ""); err != nil {
			return nil, fmt.Errorf("WS_ALLOWED_ORIGINS contains an invalid pattern %q: %w", pattern, err)
		}
		patterns = append(patterns, pattern)
	}

	return patterns, nil
}
