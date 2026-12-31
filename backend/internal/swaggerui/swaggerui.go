// Package swaggerui 提供掛載 Swagger UI 所需的 handler：
// 輸出 OpenAPI 文件時，把 info.version 換成服務實際的建置版號，
// 確保 Swagger UI 顯示的版號與 Docker image 壓版時注入的版號一致。
package swaggerui

import (
	"encoding/json"
	"fmt"
	"net/http"
)

// SpecHandler 回傳一個 handler：輸出 specJSON，並把 info.version 換成 version() 的結果。
func SpecHandler(specJSON []byte, version func() string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json; charset=utf-8")

		var doc map[string]any
		if err := json.Unmarshal(specJSON, &doc); err != nil {
			_, _ = w.Write(specJSON)
			return
		}

		if info, ok := doc["info"].(map[string]any); ok {
			info["version"] = version()
		}

		_ = json.NewEncoder(w).Encode(doc)
	}
}

const pageTemplate = `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8" />
  <title>%s · Swagger UI</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = function () {
      window.ui = SwaggerUIBundle({
        url: %q,
        dom_id: "#swagger-ui",
      });
    };
  </script>
</body>
</html>
`

// PageHandler 回傳顯示 Swagger UI 的靜態頁面，specURL 是對應的 OpenAPI 文件路徑。
func PageHandler(title, specURL string) http.HandlerFunc {
	page := fmt.Sprintf(pageTemplate, title, specURL)
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		_, _ = w.Write([]byte(page))
	}
}
