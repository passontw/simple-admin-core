# simple-admin-passontw

Monorepo 專案範本：一個 repo 就是一個完整專案。以 `./init.sh` 選擇組合，產生只含所選服務、前端、E2E 測試與資料庫 migration 的新專案；三端（後端、網頁、App）的本機 `.env` 會一併產生，啟動後即可在本機測試。

基礎為 [simple-admin-core](https://github.com/suyuan32/simple-admin-core)，後端使用 go-zero，資料庫為 PostgreSQL，快取為 Redis。

## 初始化組合

| 選項 | 後端 | 前端 | E2E | 資料庫 |
|------|------|------|-----|--------|
| 無前端 + API | `api`（只有 `/healthz`、`/version`） | 無 | 無 | 無 |
| 無前端 + gRPC | `rpc` | 無 | 無 | migration |
| 無前端 + WebSocket | `ws` | 無 | 無 | 無 |
| 網頁 | `rpc` + `web-api` | `web/` | `e2e/web`（Playwright） | migration + 網頁 seed |
| App | `rpc` + `app-api` | `app/` | `e2e/app`（Maestro） | migration + App seed |
| 網頁 + App | `rpc` + `web-api` + `app-api` | `web/` + `app/` | 兩者 | migration + 兩者 seed |

- 有選前端，後端一定是 API 服務；網頁只含網頁的 API，App 只含 App 的 API。
- 無前端時，即使選 API 也沒有網頁或 App 的 route。

`backend`、`web`、`app` 都可以再新增額外的服務：初始化時用 `--backend-service`、`--web-service`、`--app-service`（互動模式則會詢問），輸入的名稱就是資料夾名稱（例如 `backend/<名稱>`），留空預設用 `basic-service`，名稱重複會初始化失敗。額外服務是最小可執行的骨架，未串接 `Makefile`／Docker，需自行手動啟動（詳見產生後的專案 `README.md`）。

## 快速開始

```bash
./init.sh                    # 互動式選擇；或 ./init.sh --yes --name my-project --mode web+app
cd my-project
make help
```

網頁與 App 組合的本機流程：

```bash
make setup      # 啟動 PostgreSQL、Redis（docker compose），套用 migration，寫入初始資料
make dev        # 啟動後端服務（背景，log 在 .run/log）
make dev-web    # 網頁前端 http://localhost:5173
make dev-app    # App（Expo）
make e2e-web    # 網頁 E2E
make e2e-app    # App E2E（需先在模擬器安裝 App）
make stop       # 停止後端服務
```

已有 PostgreSQL 與 Redis 時，初始化時填入連線資訊，略過 `make infra-up`，直接 `make migrate`、`make seed`。

初始帳號：網頁 `admin`、App `demo`，密碼在 `backend/.env` 的 `ADMIN_PASSWORD`、`MEMBER_DEMO_PASSWORD`。

App 在 iOS 模擬器的建置、Metro 啟動與 Maestro 安裝步驟，見 [documents/development.md](documents/development.md)（已在 Xcode 26.2、iOS 26.1 模擬器驗證）。App 畫面：登入（帳號密碼）、儀表板（使用者資訊）、會員（使用者資訊、登出）。

## 測試

| 指令 | 範圍 |
|------|------|
| `make test` | 後端（`go test ./...`）、網頁、App 單元測試 |
| `cd web && yarn test` | 網頁單元測試（Vitest） |
| `cd web && yarn test:ui` | 開啟 Vitest UI，互動檢視每個測試案例的結果、錯誤與原始碼 |
| `cd web && yarn test:coverage` | 網頁測試覆蓋率，終端機輸出摘要，並於 `web/coverage/index.html` 產生逐行覆蓋率報告 |
| `cd app && yarn test` | App 單元測試（Jest） |
| `cd app && yarn test:coverage` | App 測試覆蓋率，終端機輸出摘要，並於 `app/coverage/lcov-report/index.html` 產生逐行覆蓋率報告 |

- 網頁使用 [Vitest](https://vitest.dev/) + [@testing-library/react](https://testing-library.com/docs/react-testing-library/intro/)；覆蓋率報告由 [@vitest/coverage-v8](https://vitest.dev/guide/coverage) 產生，互動式測試結果介面為 [@vitest/ui](https://vitest.dev/guide/ui)。
- App 使用 [Jest](https://jestjs.io/)（`jest-expo` preset）+ [@testing-library/react-native](https://callstack.github.io/react-native-testing-library/)；覆蓋率報告為 Jest 內建（Istanbul）。
- 兩端的 Redux-Saga 測試皆使用 [redux-saga-test-plan](https://github.com/jfairbank/redux-saga-test-plan) 的 `testSaga`／`expectSaga` API，風格一致。
- 網頁與 App 共用的 design tokens（`shared/constants/design-tokens.ts`）以一般單元測試驗證即可，不需另外的視覺回歸測試。
- `coverage/` 為測試產物，已加入兩端的 `.gitignore`，不進版控。

## Docker Image

前後端的 Docker image 由 [.github/workflows/docker-build.yml](.github/workflows/docker-build.yml) 手動觸發建置，統一壓入同一個版號並推送到 GitHub Container Registry（ghcr.io）：

```bash
gh workflow run docker-build.yml -f version=v0.1.0
```

| Image | 內容 |
|-------|------|
| `ghcr.io/<repo>-api` | 無前端 API 服務 |
| `ghcr.io/<repo>-rpc` | gRPC 服務 |
| `ghcr.io/<repo>-web-api` | 網頁用 REST API |
| `ghcr.io/<repo>-app-api` | App 用 REST API |
| `ghcr.io/<repo>-ws` | WebSocket 服務 |
| `ghcr.io/<repo>-web` | 網頁前端（Nginx） |

- 版號透過 Go `-ldflags` 於建置時壓入後端（`internal/config.AppVersion`），前端則透過 `VITE_APP_VERSION` build-arg 於 `yarn build` 時壓入；壓入後即鎖版，不受執行時環境變數影響。
- 版號會顯示在網頁登入首頁，以及 `api`、`web-api`、`app-api` 的 Swagger UI（`/swagger`）。
- `api`、`web-api`、`app-api`、`rpc`、`ws` 五個服務的 Docker image 內部一律監聽 3000 port，對外 port 由執行時的 port mapping 決定；本機開發（非容器）仍維持原本各自的獨立 port（9100/9101/9110/9120）。

## 監控（Grafana + Prometheus）

五個後端服務都曝露 Prometheus 格式的 `/metrics`，可供 Grafana 透過 Prometheus 資料來源串接：

| 服務 | /metrics 位置 | 說明 |
|------|--------------|------|
| `api`、`web-api`、`app-api`、`rpc` | Docker image 內部 `:6060/metrics` | go-zero 內建 DevServer，自動記錄請求數與延遲 |
| `ws` | 與主要服務同一個 port（`:3000/metrics`） | 本專案另外補上的模組（`backend/internal/metrics`），因為 ws 不使用 go-zero rest/zrpc |

每個服務實際曝露的指標：

| 服務 | Metric | 類型 | 說明 |
|------|--------|------|------|
| `api`、`web-api`、`app-api` | `http_server_requests_duration_ms` | Histogram | HTTP 請求延遲，labels：`path`、`method`、`code` |
| `api`、`web-api`、`app-api` | `http_server_requests_code_total` | Counter | HTTP 請求數，labels：`path`、`method`、`code` |
| `rpc` | `rpc_server_requests_duration_ms` | Histogram | gRPC 請求延遲，labels：`method` |
| `rpc` | `rpc_server_requests_code_total` | Counter | gRPC 請求數，labels：`method`、`code` |
| `ws` | `ws_connected_clients` | Gauge | 目前 WebSocket 連線數 |
| 全部服務 | `go_*`、`process_*` | 各種 | Go runtime 與行程層級的標準指標 |

### 串接步驟

1. **啟動服務時開放 metrics port**：Docker image 內部的 metrics port 固定為 6060（`api`/`web-api`/`app-api`/`rpc`）或與主要服務共用 3000（`ws`），啟動容器時加上對應的 `-p`，例如：
   ```bash
   docker run -d -p 9100:3000 -p 19100:6060 ghcr.io/<repo>-web-api:v0.1.0
   ```
2. **Prometheus 設定 scrape target**，於 `prometheus.yml` 新增：
   ```yaml
   scrape_configs:
     - job_name: simple-admin-core
       static_configs:
         - targets:
             - localhost:19100   # web-api 範例，依實際對外 port 調整
   ```
3. **Grafana 新增 Prometheus 資料來源**，指向上述 Prometheus server，之後即可用 `http_server_requests_duration_ms`、`rpc_server_requests_code_total`、`ws_connected_clients` 等指標建立看板。

### 除錯用 pprof（選用）

`api`、`web-api`、`app-api`、`rpc`、`ws` 都支援環境變數 `DEV`（布林值，預設 `false`）控制是否額外開啟 `/debug/pprof` 除錯介面（與 `/metrics` 在同一個 port）。正式環境應保持 `DEV=false`，只有需要分析效能問題時才臨時設為 `true`：

```bash
docker run -d -p 19100:6060 -e DEV=true ghcr.io/<repo>-web-api:v0.1.0
```

## 日誌（Grafana + Loki）

五個後端服務都使用 go-zero 的 log 模組（`core/logx`），預設設定（`Mode: console`、`Encoding: json`，詳見各服務 `etc/core.yaml` 的 `Log:` 區塊）就會把結構化 JSON log 寫到 stdout，不需要額外開發或曝露任何接口，Loki 直接透過 Promtail／Docker log driver 收集容器 stdout 即可。

實際輸出範例（`api` 服務）：

```json
{"@timestamp":"2027-01-01T09:03:48.167+09:00","caller":"handler/loghandler.go:167","content":"[HTTP] 200 - GET /healthz - [::1]:63921 - curl/8.7.1","duration":"0.3ms","level":"info","span":"7dabd910b1dd21b0","trace":"0406cea0dc253ae887e607695b61af03"}
```

常用欄位：

| 欄位 | 說明 |
|------|------|
| `@timestamp` | 時間戳 |
| `level` | 日誌等級（`debug`/`info`/`error`/`severe`） |
| `content` | 日誌內容 |
| `caller` | 程式碼位置 |
| `duration` | 請求耗時（HTTP/RPC 存取日誌才有） |
| `trace`、`span` | 分散式追蹤 ID（有 tracing 時才有） |

### 串接步驟

1. **Promtail 收集容器 log 並推送到 Loki**，`promtail` 設定範例（用 Docker service discovery）：
   ```yaml
   scrape_configs:
     - job_name: docker
       docker_sd_configs:
         - host: unix:///var/run/docker.sock
           refresh_interval: 5s
       relabel_configs:
         - source_labels: [__meta_docker_container_name]
           regex: '/(.*)'
           target_label: container
       pipeline_stages:
         - json:
             expressions:
               level: level
               timestamp: '@timestamp'
         - labels:
             level:
   ```
   - 若是 Kubernetes 部署，改用 Promtail 的 `kubernetes_sd_configs`，或直接用 Grafana Loki 官方的 Helm chart（例如 `loki-stack`），兩者都只需要讀取容器 stdout，不需要改動本專案程式碼。
2. **Grafana 新增 Loki 資料來源**，指向 Loki server（例如 `http://loki:3100`）。
3. 在 Grafana Explore／Dashboard 用 LogQL 查詢，例如：
   ```logql
   {container="core-web-api"} | json | level="error"
   ```
   即可篩選出 `web-api` 容器的 error 等級日誌。

### 本機開發時的日誌等級

各服務 `etc/core.yaml` 的 `Log.Level` 預設為 `info`；若要在本機除錯時看到 `debug` 等級的日誌，可在 YAML 或以環境變數 `LOG_LEVEL=debug` 覆寫（go-zero logx 內建的環境變數覆寫機制）。

## 目錄

```text
backend/    Go module：rpc、web-api、app-api、api、ws、cmd/seed、migrations
shared/     web 與 app 共用的前端常數（design tokens），各自以 @shared/* 路徑別名引用
web/        React 19 + Vite + MUI + Redux-Saga
app/        Expo / React Native + TypeScript + Redux-Saga + React Native Paper
e2e/        web（Playwright）、app（Maestro）
deploy/     docker compose（PostgreSQL、Redis）
scripts/    dev.sh（啟動、停止、狀態）
documents/  專案文件
```

## 文件

| 文件 | 內容 |
|------|------|
| [documents/architecture.md](documents/architecture.md) | 組合、目錄、服務與埠、API 契約、資料庫策略、設計取捨 |
| [documents/development.md](documents/development.md) | 本機開發、環境設定、測試、常見問題 |
| [documents/init.md](documents/init.md) | `init.sh` 的選項與行為 |

## 參考的官方文件與文章

設計與實作所依據的文件，依主題分類。

### 後端（go-zero）

- [API DSL 語法](https://go-zero.dev/reference/api-dsl/)
- [goctl 常見問題](https://go-zero.dev/community/faq/goctl/)
- [專案建立](https://go-zero.dev/getting-started/project-creation/)
- [gRPC 伺服端設定](https://go-zero.dev/guides/grpc/server/configuration/)

### 資料庫

- [Ent：Versioned Migrations（Atlas）](https://entgo.io/docs/versioned-migrations)
- [golang-migrate：PostgreSQL 教學](https://github.com/golang-migrate/migrate/blob/master/database/postgres/TUTORIAL.md)（比較後未採用）
- [PostgreSQL Docker 官方映像](https://hub.docker.com/_/postgres)
- [Redis Docker 官方映像](https://hub.docker.com/_/redis)
- [Docker Compose：啟動順序與 healthcheck](https://docs.docker.com/compose/how-tos/startup-order/)

### WebSocket

- [coder/websocket](https://pkg.go.dev/github.com/coder/websocket)（採用）
- [gorilla/websocket](https://github.com/gorilla/websocket)（比較後未採用）

### Monorepo 與專案結構

- [Go：Organizing a Go module](https://go.dev/doc/modules/layout)
- [Expo：Work with monorepos](https://docs.expo.dev/guides/monorepos/)

### App（Expo / React Native）

- [環境變數（EXPO_PUBLIC_ 前綴）](https://docs.expo.dev/guides/environment-variables/)
- [Android Studio 模擬器（10.0.2.2）](https://docs.expo.dev/workflow/android-studio-emulator/)
- [expo-secure-store](https://docs.expo.dev/versions/latest/sdk/securestore/)
- [React Native Paper](https://callstack.github.io/react-native-paper/)（UI 元件庫，design tokens 對齊 web 的 MUI 預設值）
- [Development builds](https://docs.expo.dev/develop/development-builds/introduction/)
- [E2E 測試（EAS Build）](https://docs.expo.dev/build-reference/e2e-tests/)
- [Maestro：安裝 CLI](https://docs.maestro.dev/maestro-cli/how-to-install-maestro-cli)
- [Maestro：Quickstart](https://docs.maestro.dev/get-started/quickstart)

### 網頁（Vite / Playwright）

- [Vite：環境變數與模式](https://vite.dev/guide/env-and-mode)
- [Vite：Server 選項](https://vite.dev/config/server-options)
- [Playwright：webServer](https://playwright.dev/docs/test-webserver)
- [Playwright：Authentication](https://playwright.dev/docs/auth)
- [Playwright：Reporters](https://playwright.dev/docs/test-reporters)
