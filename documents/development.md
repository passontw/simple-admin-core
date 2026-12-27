# 本機開發

## 需要的工具

| 工具 | 用途 |
|------|------|
| Go（見 `backend/go.mod`） | 後端 |
| Atlas CLI | `make migrate`、產生 migration |
| Docker | `make infra-up`（已有 PostgreSQL / Redis 可不裝） |
| Node.js、Yarn | `web/`、`app/` |
| Playwright 瀏覽器 | `e2e/web`，首次執行 `npx playwright install chromium` |
| Maestro CLI | `e2e/app` |
| Xcode / Android Studio | 在模擬器執行 App |

## 環境設定

初始化時由各元件的 `.env.example` 產生 `.env`，`.env` 不進版控。

| 檔案 | 主要變數 |
|------|----------|
| `backend/.env` | `DB_*`、`REDIS_*`、`JWT_ACCESS_SECRET`、`RPC_AUTH_TOKEN`（兩者至少 32 字元）、`LOGIN_VERIFY`、`CORS_ORIGIN`、各服務埠、`ADMIN_PASSWORD`、`MEMBER_DEMO_PASSWORD`、`WS_ALLOWED_ORIGINS` |
| `web/.env` | `VITE_API_URL`（預設 `http://localhost:9100`） |
| `app/.env` | `EXPO_PUBLIC_API_URL`（預設 `http://localhost:9110`） |
| `e2e/web/.env` | `BASE_URL`、`TEST_USERNAME`、`TEST_PASSWORD` |
| `e2e/app/.env` | `APP_ID`、`TEST_USERNAME`、`TEST_PASSWORD` |

重點：

- `LOGIN_VERIFY=disable` 略過圖形驗證碼，只供本機與 E2E；範本預設值為 `captcha`，正式環境不要使用 `disable`。
- `CORS_ORIGIN=*` 只供本機；正式環境填網頁網址。
- `EXPO_PUBLIC_` 前綴的變數會被內嵌到 App 套件，不可放機密。
- `WS_ALLOWED_ORIGINS` 為逗號分隔的 host pattern，空值只允許同源，不接受 `*`。

## 服務與埠

| 服務 | 埠 |
|------|----|
| rpc | 9101 |
| web-api、api | 9100 |
| app-api | 9110 |
| ws | 9120 |
| Vite | 5173 |

Prometheus 預設埠：web-api 4000、rpc 4001、app-api 4002、api 4003。埠被其他程序占用時，改 `backend/.env` 的埠與 `RPC_ADDR`；`scripts/dev.sh` 啟動後若服務自己退出，會回報逾時並指出 log 位置（`.run/log/<服務>.log`）。

`DEV_SERVICES="rpc web-api" make dev` 只啟動指定的服務。

## 資料庫

- schema 來源：`backend/rpc/ent/schema`。
- 產生 migration：`cd backend && make migrate-diff name=<說明>`，需要 `ATLAS_DEV_URL` 指向一個可被清空的空資料庫；產生後與 schema 一併 commit，並確認 `atlas.sum` 有更新。
- 套用：`make migrate`。
- 初始資料：`make seed`，可重複執行，已存在的資料不會被覆寫。對執行中的 web-api 重跑 seed 後，需重啟 web-api，Casbin 的記憶體快取才會更新。
- `casbin_rules` 表由 Casbin adapter 使用，不在 Ent schema，因此以手寫 migration 管理，`atlas.hcl` 設定了不刪除未在 schema 的表。
- 員工帳號採軟刪除，`(tenant_id, username)` 的唯一索引仍會被已刪除的列占用，刪除後不能立即用同名帳號重建。

## 測試

| 指令 | 範圍 |
|------|------|
| `make test` | 後端（`go test ./...`）、網頁、App 單元測試 |
| `cd web && yarn test` | 網頁單元測試（Vitest + @testing-library/react） |
| `cd web && yarn test:ui` | 開啟 Vitest UI，互動檢視每個測試案例的結果、錯誤與原始碼 |
| `cd web && yarn test:coverage` | 網頁覆蓋率（@vitest/coverage-v8），報告於 `web/coverage/index.html` |
| `cd app && yarn test` | App 單元測試（Jest + jest-expo + @testing-library/react-native） |
| `cd app && yarn test:coverage` | App 覆蓋率（Jest 內建），報告於 `app/coverage/lcov-report/index.html` |
| `make e2e-web` | 啟動後端與 Vite，執行 Playwright（`TEST_USERNAME` / `TEST_PASSWORD` 為已存在的管理員） |
| `make e2e-app` | 執行 Maestro `smoke`、`regression` 流程 |

web 與 app 的 Redux-Saga 測試皆用 [redux-saga-test-plan](https://github.com/jfairbank/redux-saga-test-plan) 的 `testSaga`／`expectSaga`，風格一致。`coverage/` 為測試產物，已列入兩端的 `.gitignore`。

`e2e/web` 的測試資料以 `e2e` 加時間字串為前綴；失敗中斷時可能留下測試資料，可在員工、角色頁面手動刪除。

### App

- iOS 模擬器與 Expo Web 可用 `http://localhost:9110`；Android 模擬器改 `http://10.0.2.2:9110`；實體手機改開發機的區網 IP。
- Maestro 需要已安裝在模擬器的 App（development build），`appId` 為 `app/app.json` 的 bundle identifier。
- iOS 模擬器的建置與執行（已在 Xcode 26.2、iOS 26.1 模擬器驗證）：
  1. `cd app && npx expo prebuild --platform ios`，再 `cd ios && pod install`（終端機需為 UTF-8，例如 `export LANG=en_US.UTF-8`）。
  2. `xcodebuild -workspace ios/*.xcworkspace -scheme <scheme> -configuration Debug -destination 'id=<模擬器 UDID>' build`，用 `xcrun simctl install` 安裝產生的 `.app`。
  3. `cd app && yarn start` 啟動 Metro（Debug 版從 Metro 載入 JS）。
  4. 安裝 Maestro：`brew install mobile-dev-inc/tap/maestro`，然後 `make e2e-app`。`ios/` 為產生物，已被 `.gitignore` 排除。
- 登入畫面使用 `KeyboardAvoidingView`，避免軟體鍵盤開啟時蓋住登入按鈕。
- 登入只允許會員角色（代碼 `003`）；管理員帳號登入 App 會得到與密碼錯誤相同的訊息。

## 權限模型

- 角色代碼 `001` 為超級管理員，`002` 為員工，`003` 為 App 會員。
- web-api 以 Casbin 比對角色代碼與 API；會員角色沒有任何政策。
- web-api 與 app-api 共用 JWT 簽章密鑰，app-api 的 `TokenGuard` 另外要求 token 的 `roleId` 含 `003`，因此管理員的 token 不能呼叫 app-api。
- App 登出只讓目前這一個 token 失效（Redis 黑名單，TTL 為 token 剩餘有效期）。

## 已知的安全限制

範本是骨架，以下項目已知但未實作，正式環境前需要評估：

- app-api 與 web-api 登入沒有節流或帳號鎖定，建議在閘道或服務層加上限流。
- 登入對「帳號不存在」不執行 bcrypt，回應時間可推測帳號是否存在。
- `refresh_token`、`access_token` 沿用舊 token 的角色宣告，而非重新查詢資料庫角色；角色被降級後，舊 token 仍可換發到過期為止。
- app-api 的 token 在帳號停用或移除會員角色後，到過期前仍可使用。
- ws 沒有身分驗證與連線數、訊息速率上限，不可用於承載敏感資料。
- 與 rpc 的連線預設不使用 TLS，`RPC_AUTH_TOKEN` 以明文在內網傳送。
- `/metrics` 監聽 0.0.0.0，沒有驗證。
- seed 只檢查密碼非空，且帳號名固定為 `admin`、`demo`；非本機環境請使用強密碼，或不要執行 `--surface app`。
- web-api 與 app-api 共用 JWT 簽章密鑰，任一服務被攻破即可偽造另一端的 token。

## 常見問題

| 現象 | 處理 |
|------|------|
| `make dev` 回報服務逾時 | 看 `.run/log/<服務>.log`，多半是埠被占用或 `.env` 缺值 |
| 登入一律失敗且訊息為密碼錯誤 | 確認帳號已執行 `make seed`，網頁用 `admin`、App 用 `demo` |
| 網頁 E2E 全部被略過 | `e2e/web/.env` 未設定 `TEST_USERNAME` / `TEST_PASSWORD` |
| Android 模擬器連不到後端 | `EXPO_PUBLIC_API_URL` 改用 `10.0.2.2` |
| 修改 `.api` 後型別不一致 | `cd backend && make gen-web-api`（或 `gen-app-api`、`gen-api`） |
