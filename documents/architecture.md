# 架構設計

本專案是單一 monorepo：一個 repo 就是一個完整專案。`./init.sh` 依選擇的組合，把不需要的服務、前端、測試與設定整批移除，只留下所選組合。

## 初始化組合

| 組合 | 後端服務 | 前端 | E2E | 資料庫 |
|------|----------|------|-----|--------|
| 無前端 + API | `backend/api` | 無 | 無 | 無 |
| 無前端 + gRPC | `backend/rpc` | 無 | 無 | schema migration |
| 無前端 + WebSocket | `backend/ws` | 無 | 無 | 無 |
| 網頁 | `backend/rpc` + `backend/web-api` | `web/` | `e2e/web` | schema migration + web seed |
| App | `backend/rpc` + `backend/app-api` | `app/` | `e2e/app` | schema migration + app seed |
| 網頁 + App | `backend/rpc` + `backend/web-api` + `backend/app-api` | `web/` + `app/` | `e2e/web` + `e2e/app` | schema migration + web seed + app seed |

規則：

- 有選前端，後端一律是 API 服務（REST，BFF 模式），gRPC 的 `rpc` 是內部資料層。
- 無前端時，選 API 也只有基礎路由（`/healthz`、`/version`），不含任何網頁或 App 的 API route。
- 網頁的 API 只在 `web-api`，App 的 API 只在 `app-api`，兩者是各自獨立的服務與埠，互不包含對方的路由。

## 多服務支援

`backend/`、`web/`、`app/` 底下都可以建立多個服務，各自是獨立的資料夾：

- 初始化時依序詢問每個服務的名稱，輸入的名稱直接作為該服務的資料夾名稱（例如 `backend/<服務名稱>/`、`web/<服務名稱>/`、`app/<服務名稱>/`）。
- 未輸入服務名稱時，該服務預設以 `basic-service` 作為名稱初始化。
- 同一層（`backend`、`web`、`app`）底下的服務名稱不可重複；重複時初始化失敗並回報錯誤。

## 目錄

```text
.
├── backend/                 Go module（單一 go.mod）
│   ├── internal/            各服務共用套件（constants、errorresponse、validation、logsanitizer、tokenid）
│   ├── rpc/                 gRPC 服務（go-zero zrpc + Ent），唯一存取資料庫的業務層
│   ├── web-api/             網頁前端的 REST（BFF）
│   ├── app-api/             App 前端的 REST（BFF）
│   ├── api/                 無前端時的基礎 REST 服務（只有 /healthz、/version）
│   ├── ws/                  WebSocket 服務
│   ├── cmd/seed/            依 surface（web / app）寫入初始資料
│   └── migrations/          Atlas versioned migration（SQL）
├── shared/                  web 與 app 共用的前端常數（design tokens），各自以路徑別名 @shared/* 引用
├── web/                     React 19 + Vite + MUI + Redux-Saga
├── app/                     Expo / React Native + TypeScript + Redux-Saga + React Native Paper
├── e2e/
│   ├── web/                 Playwright
│   └── app/                 Maestro
├── deploy/                  docker compose（PostgreSQL、Redis）
├── documents/               專案文件
├── init.sh                  初始化指令
├── Makefile                 日常指令
└── README.md
```

## 服務與埠

| 服務 | 預設埠 | 說明 |
|------|--------|------|
| rpc | 9101 | gRPC，資料庫與 Casbin |
| web-api | 9100 | 網頁 REST，JWT + Casbin |
| app-api | 9110 | App REST，JWT（無 Casbin） |
| api | 9100 | 基礎 REST（單獨使用） |
| ws | 9120 | WebSocket（`/ws`）與 `/healthz` |
| web（Vite） | 5173 | 開發伺服器 |

請求流程：`web / app -> web-api / app-api -> rpc -> Ent -> PostgreSQL`。

## API 契約

回應格式：成功 HTTP 200 `{ code: 0, msg, data }`，失敗 `{ code, msg }` 並依 code 對應 HTTP 狀態（3=400、16=401、7=403、5=404、6/9/10=409、8=429、14=503，其餘 500）。

### web-api

保留原有路徑（不加前綴）：`POST /user/login`、`GET /user/info`、`GET /user/logout`、員工 `POST /user/list|/user|/user/create|/user/update|/user/delete`、角色 `POST /role/list|/role|/role/create|/role/update|/role/delete`、授權 `/authority/api/*`、`GET /healthz`、`GET /version`。

登入驗證碼由設定 `ProjectConf.LoginVerify` 控制，新增 `disable`（略過圖形驗證碼，供本機與 E2E 使用）。

### app-api

| 方法 | 路徑 | 說明 |
|------|------|------|
| POST | `/app/auth/login` | `{ username, password }` -> `{ userId, token, expire }` |
| POST | `/app/auth/logout` | Bearer token，token 立即失效 |
| GET | `/app/member/me` | Bearer token -> `{ id, username, nickname }` |
| GET | `/healthz` | 健康檢查 |
| GET | `/version` | 版本 |

## 資料庫

- schema 的單一事實來源是 `backend/rpc/ent/schema`。Ent 官方文件的 versioned migration 以 Atlas 為主，因此用 `atlas migrate diff` 由 Ent schema 產生 `backend/migrations/*.sql`，用 `atlas migrate apply` 套用。
- seed 不放進 migration（Atlas 沒有 seed 標準），由 `backend/cmd/seed --surface web,app` 寫入，並且可重複執行：
  - web：角色（超級管理員 `001`、員工 `002`）、管理員帳號、API 與 Casbin 政策。
  - app：會員角色、示範會員帳號。
- 管理員與示範會員密碼由 `.env` 的 `ADMIN_PASSWORD`、`MEMBER_DEMO_PASSWORD` 提供，程式以 bcrypt 寫入。

## 環境設定

每個元件各有 `.env.example`，初始化時複製成 `.env` 並填入實際值（機密以隨機值產生），`.env` 一律不進版控。

| 檔案 | 內容 |
|------|------|
| `backend/.env` | 資料庫、Redis、JWT、RPC 認證 token、各服務埠、管理員與示範會員密碼 |
| `web/.env` | `VITE_API_URL` |
| `app/.env` | `EXPO_PUBLIC_API_URL`（Expo 只內嵌 `EXPO_PUBLIC_` 前綴，不可放機密） |
| `e2e/web/.env`、`e2e/app/.env` | 測試帳號、`BASE_URL` / `APP_ID` |

## 設計取捨

- JS 端不用 workspaces：Expo 與 Vite 各自綁定不同的 React 版本，Expo 官方文件指出重複的 React 版本會導致執行錯誤，因此 `web/` 與 `app/` 各自獨立安裝，沒有共用 JS package。兩端重複的常數（例如 MUI 色票）改放在根目錄 `shared/`，純原始碼、不是獨立 package，web 以 Vite `resolve.alias`、app 以 Metro `watchFolders` + `tsconfig.json` 的 `paths` 解析 `@shared/*`。
- 單一 Go module：官方 `go.dev/doc/modules/layout` 對 server 專案建議單一 go.mod、`cmd/` 放可執行檔、共用邏輯放 `internal/`。
- 每個前端一個 BFF：網頁與 App 的授權模型、路由與變更節奏不同，拆成獨立服務，才能做到「選什麼前端就只有什麼 API」。
