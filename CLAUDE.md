# 專案架構

Monorepo 範本：一個 repo 就是一個完整專案，由 `init.sh` 依選擇的組合保留所需部分。Go module 名稱為 `github.com/suyuan32/simple-admin-core`（`init.sh` 會改寫成使用者的路徑）。詳細設計見 `documents/architecture.md`，本機開發見 `documents/development.md`。

## 組成

| 部分 | 目錄 | 技術 | 說明 |
|------|------|------|------|
| RPC | `backend/rpc/` | go-zero zRPC、Ent、Casbin | 埠 9101，唯一存取資料庫的業務層 |
| 網頁 API | `backend/web-api/` | go-zero REST | 埠 9100，JWT + Casbin，透過 gRPC 呼叫 RPC |
| App API | `backend/app-api/` | go-zero REST | 埠 9110，JWT + TokenGuard，只允許會員角色 `003` |
| 基礎 API | `backend/api/` | go-zero REST | 無前端時使用，只有 `/healthz`、`/version` |
| WebSocket | `backend/ws/` | coder/websocket | 埠 9120，`/ws` |
| 網頁 | `web/` | React + Vite + MUI + Redux-Saga | 員工與角色管理 |
| App | `app/` | Expo / React Native + TypeScript + React Native Paper | 登入、登出、儀表板、會員 |
| E2E | `e2e/web`、`e2e/app` | Playwright、Maestro | |
| 部署 | `deploy/docker-compose.yml` | Docker Compose | 只提供 PostgreSQL 與 Redis |

請求流程：`web / app -> web-api / app-api -> rpc -> Ent -> PostgreSQL`。

## 後端目錄

```text
backend/internal/            各服務共用套件（errorresponse、validation、logsanitizer、tokenid）
backend/<服務>/desc/         .api 定義，入口為 all.api
backend/<服務>/internal/     handler、logic、middleware、svc、types
backend/<服務>/etc/core.yaml 服務設定，以 ${VAR} 讀環境變數
backend/rpc/core.proto       proto 入口，分檔定義在 rpc/desc/
backend/rpc/ent/schema/      資料模型；rpc/ent 其餘檔案為產生碼
backend/migrations/          Atlas migration
backend/cmd/seed/            依 surface（web、app）寫入初始資料
```

## API 回應格式

- 成功：HTTP 200 `{ code: 0, msg, data }`。錯誤：`{ code, msg }`，HTTP 狀態依 code：3=400、16=401、7=403、5=404、6/9/10=409、8=429、14=503，其餘 500。
- 500 與 503 的 `msg` 為通用訊息，原始錯誤只寫日誌。
- 路由不存在、逾時、panic 等框架層錯誤由 `errorresponse.NewRouter` 轉為相同格式。
- 中文訊息一律使用繁體。欄位驗證訊息由 `backend/internal/validation` 以 `go:linkname` 取代框架內建的簡體翻譯，升級 go-zero 時需確認其測試通過。
- 實作於 `backend/internal/errorresponse`。logic 以回傳 `error` 表示失敗，不得以 `Code` 非 0 的成功回應表示。
- logic 層的內部錯誤（JWT 簽章、Redis）要轉成 `errorx.NewInternalError`，避免原始訊息被當成 400 回給用戶端。

## 授權規則

- Casbin 以角色代碼為主體。`001` 超級管理員、`002` 員工、`003` App 會員；會員沒有任何 Casbin 政策。
- app-api 只允許 `003` 登入；`TokenGuard` 要求 JWT 的 `roleId` 含 `003` 並檢查 Redis 黑名單。web-api 與 app-api 共用 JWT 簽章密鑰，因此這項檢查不可移除。
- 登入失敗一律回同樣的「使用者名稱或密碼錯誤」，不洩漏帳號是否存在或角色。
- JWT 不帶 `deptId`：go-zero 的 authhandler 讀到該宣告時會做 `json.Number` 斷言，值為 nil 會 panic。
- 每個 JWT 要帶隨機 `jti`（`backend/internal/tokenid`），否則同秒登入會得到相同 token，登出黑名單會誤殺。
- 新增 web-api 授權路由時，同步更新 `backend/cmd/seed` 的 API 清單與 Casbin 政策。

## 指令

根目錄 `make help` 列出全部。後端指令須先 `cd backend/`：

| 用途 | 指令 |
|------|------|
| 建置 | `go build ./...` |
| 靜態檢查 | `go vet ./...` |
| 測試 | `go test ./...` |
| 產生 API 程式碼 | `make gen-web-api`、`make gen-app-api`、`make gen-api` |
| 產生 RPC 程式碼 | `make gen-rpc` |
| 產生 Ent 程式碼 | `make gen-ent` |
| 產生 migration | `make migrate-diff name=<說明>` |

前端指令須先 `cd web/` 或 `cd app/`：`yarn dev` / `yarn start`、`yarn build`、`yarn test`、`yarn install`。

- Ent 程式碼只能用 `make gen-ent` 產生。`go generate` 缺少 `intercept` 等 feature 與樣板。
- 資料庫初始化不走 HTTP：`make migrate` 套用 Atlas migration，`make seed` 寫入初始資料。
- 不使用 JS workspaces，`web/` 與 `app/` 各自獨立安裝。

## Git 工作流程

- 所有功能開發在 feature branch 進行，命名為 `feat/<簡述>`。
- 完成後開 PR 合併至 main，PR merge 後刪除來源分支。
- 不直接 push 到 main。

## 已知問題

- `go vet` 在 `backend/web-api/internal/types/types.go:7-8` 有 2 個既有問題（`ApiAuthorityInfo` 的 validate tag 用 `=`），修改會改變驗證行為，尚未處理。
- `make gen-*` 使用 `goctls`，本機若只有 `goctl`，產生後需手動補回 `httpx.Parse(r, &req, true)` 與 `svcCtx.Trans.TransError(...)`。
- 員工採軟刪除，`(tenant_id, username)` 唯一索引仍會被已刪除的列占用。
- 多租戶尚未實作：`user` schema 保留 `tenant_id` 欄位，但沒有任何隔離。
