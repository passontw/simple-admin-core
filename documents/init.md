# 初始化指令

`./init.sh` 從本範本產生一個新的 monorepo 專案，只保留所選組合需要的服務、前端、測試與設定。

## 互動模式

```bash
./init.sh
```

依序詢問：專案名稱、前端組合、後端類型（僅無前端時）、Go module 路徑、輸出目錄、資料庫與 Redis 連線、App 識別碼。每一題的括號內是預設值，直接按 Enter 即採用。

## 非互動模式

```bash
./init.sh --yes --name my-project --mode web+app
./init.sh --yes --name my-grpc --mode none --backend grpc
```

選項見 `./init.sh --help`。未提供的選項在 `--yes` 下一律使用預設值；資料庫與 Redis 密碼、JWT 與 RPC 認證 token、管理員與示範會員密碼預設隨機產生，寫入各元件的 `.env`。

## 組合

| `--mode` | `--backend` | 保留 |
|----------|-------------|------|
| `none` | `api` | `backend/api` |
| `none` | `grpc` | `backend/rpc`、`backend/migrations`、`deploy` |
| `none` | `websocket` | `backend/ws` |
| `web` | （固定 api） | `backend/rpc`、`backend/web-api`、`backend/migrations`、`backend/cmd`、`web`、`e2e/web`、`deploy` |
| `app` | （固定 api） | `backend/rpc`、`backend/app-api`、`backend/migrations`、`backend/cmd`、`app`、`e2e/app`、`deploy` |
| `web+app` | （固定 api） | 上列兩者聯集 |
| `web-only` | （無後端） | `web` 唯一保留的元件；無 `backend`、`deploy`、`e2e` |
| `app-only` | （無後端） | `app` 唯一保留的元件；無 `backend`、`deploy`、`e2e` |

## 初始化做了什麼

1. 複製範本中受版控的檔案到輸出目錄。
2. 移除未選擇的服務、前端、E2E、migration、部署檔。
3. 把 Go module 路徑、App 的 bundle identifier / scheme / slug 換成你的值。
4. 由各元件的 `.env.example` 產生 `.env`，填入連線資訊與隨機機密。
5. 產生專案專屬的 `README.md`。
6. 安裝相依套件（`go mod tidy`、`yarn install`、`npm install`），可用 `--no-install` 略過。
7. `git init` 並建立第一個 commit，可用 `--no-git` 略過。

## 初始化之後

```bash
cd <輸出目錄>
make help
```

網頁與 App 組合的標準流程：`make infra-up`（或使用既有的 PostgreSQL / Redis）、`make migrate`、`make seed`、`make dev`，再用 `make dev-web` 或 `make dev-app` 啟動前端。

`web-only`／`app-only` 沒有後端，`Makefile` 不會有 `infra-up`、`migrate`、`seed`、`dev`、`e2e-web`、`e2e-app` 等指令，直接用 `make dev-web` 或 `make dev-app` 啟動前端即可；前端 `.env` 的 API URL 預設指向 `http://localhost:9100`／`9110`，需自行改成要串接的後端位址。
