# 專案架構

以 simple-admin-core 為基礎的後台骨架系統。Go module 名稱為 `github.com/suyuan32/simple-admin-core`。

## 組成

| 部分 | 目錄 | 技術 | 說明 |
|------|------|------|------|
| API | `api/` | go-zero REST | 埠 9100，JWT 與 Casbin 授權，透過 gRPC 呼叫 RPC |
| RPC | `rpc/` | go-zero zRPC、Ent、Casbin | 埠 9101，唯一存取資料庫的業務層 |
| 前端 | `frontend/` | React 19、Vite、MUI 9、Redux Saga、yarn workspaces | `apps/tenant`（埠 5174）租戶後台；`apps/platform` 已移除；一律呼叫真實後端（`frontend/.env` 設 `VITE_DOMAIN_URL=http://localhost:9100`） |
| 部署 | `deploy/docker-compose/` | Docker Compose | 只提供 PostgreSQL 與 Redis |

JobRpc 與 McmsRpc 預設停用。

## 後端目錄

```text
api/desc/            .api 定義，入口為 all.api
api/internal/        handler、logic、middleware、svc、types
api/etc/core.yaml    API 設定
rpc/core.proto       proto 入口，分檔定義在 rpc/desc/
rpc/internal/        logic、server、svc、utils
rpc/ent/schema/      資料模型；rpc/ent 其餘檔案為產生碼
rpc/etc/core.yaml    RPC 設定
```

請求流程：`handler -> api logic -> RPC client -> rpc logic -> Ent`。

## 後端功能模組

已保留的模組：
- **使用者管理**（User）：建立、查詢、更新、刪除使用者
- **角色管理**（Role）：角色與 Casbin 授權
- **API 授權**（Authority）：角色與 API 的授權對應
- **設定管理**（Configuration）
- **郵件**（EmailLog、EmailProvider）
- **簡訊**（SmsLog、SmsProvider）
- **任務**（Task、TaskLog）
- **公開使用者**（PublicUser）：登入、註冊、忘記密碼

已移除的模組（與原始 simple-admin-core 相比）：
- 菜單管理、接口管理（menu、api endpoint 管理頁面）
- 令牌管理（token 管理頁面）
- 職位管理（position）
- 字典管理（dictionary，後端仍保留）
- 部門管理（department）
- 第三方登入管理（OAuth Provider）
- 租戶管理（Tenant）
- 套餐管理（Plan）

## 前端目錄

```text
frontend/apps/tenant       租戶後台
frontend/packages/ui       主題、版面、純呈現元件
frontend/packages/core     actions、reducers、sagas、apis、store
frontend/packages/features 後台共用的 screens
```

分層依 react-skelton。資料流為 `view -> screens/XxxScreen/index.js -> action -> saga -> apis -> reducer -> store`。

- view 與元件不得直接呼叫 apis。
- 清單類功能使用 `createCrudActions`、`createCrudReducer`、`createCrudSagas`、`createCrudApi`。
- API 一律透過 `createRealApi`，無 mock 模式。
- **新增或修改 hook、完成或修改功能後，必須執行 `yarn test:e2e` 驗證所有 e2e 測試通過**：
  - 測試失敗時，確認失敗原因是否屬於本次改動範圍
  - 屬於本次範圍：修正後重跑測試直到全部通過
  - 超出本次範圍：停止並詢問使用者如何處理，不擅自修改
- **禁止在業務元件中直接使用 `useEffect`**，改用以下方式：
  - 掛載時執行一次：`useMount(fn)`（來自 `@sa/ui`）
  - 全域鍵盤 / 視窗事件：`useWindowEvent(type, handler)`（來自 `@sa/ui`）
  - DOM 同步更新（`document.title`、`window.scrollTo`）：直接在 render body 執行
  - 依賴變化時呼叫：用 `useRef` 比對前後值，在 render body 中呼叫
  - `useWindowEvent` 內部使用 `useEffect` 是允許的，但不得在元件檔案直接 import `useEffect`

## 前端畫面分布

| 畫面 | 位置 |
|------|------|
| 儀表板、無權限頁面 | `apps/tenant/src/screens/` |
| 登入、忘記密碼、註冊、使用者、角色、個人資料 | `packages/features/src/screens/` |

## API 回應格式

- 成功：HTTP 200 `{ code: 0, msg, data }`。錯誤：`{ code, msg }`，HTTP 狀態依 code：3=400、16=401、7=403、5=404、6/9/10=409、8=429、14=503，其餘 500。
- 500 與 503 的 `msg` 為通用訊息，原始錯誤只寫日誌。
- 路由不存在、逾時、panic 等框架層錯誤由 `errorresponse.NewRouter` 轉為相同格式。
- 中文訊息一律使用繁體。欄位驗證訊息由 `api/internal/utils/validation` 以 `go:linkname` 取代框架內建的簡體翻譯，升級 go-zero 時需確認其測試通過。
- 實作於 `api/internal/utils/errorresponse`。logic 以回傳 `error` 表示失敗，不得以 `Code` 非 0 的成功回應表示。
- JWT 過期（code 16）或無權限（code 7）時，前端自動登出。

## 授權規則

- Casbin 以角色代碼為主體。超級管理員代碼為 `001`，名稱為 `role.admin`。
- 公開註冊預設關閉（`RegisterVerify: disable`），預設角色為 id 2。
- 三個註冊 logic 在建立使用者前必須呼叫 `ensureRegisterDefaultRoleIsSafe`（`api/internal/logic/publicuser/register_guard.go`）。
- 新增可授權或可建立帳號的端點時，必須同步加入該檔的 `privilegeEscalationEndpoints`。

## 指令

| 用途 | 指令 |
|------|------|
| 建置 | `go build ./...` |
| 靜態檢查 | `go vet ./...` |
| 測試 | `go test ./api/internal/logic/publicuser/...` |
| 產生 API 程式碼 | `make gen-api` |
| 產生 RPC 程式碼 | `make gen-rpc` |
| 產生 Ent 程式碼 | `make gen-ent` |
| 前端開發、建置、檢查、測試 | 在 `frontend/` 執行 `yarn dev`、`yarn build`、`yarn lint`、`yarn test` |

- Ent 程式碼只能用 `make gen-ent` 產生。`go generate` 缺少 `intercept` 等 feature 與樣板。
- 初始化資料庫端點為 `GET /core/init/database`。

## Git 工作流程

- 所有功能開發在 feature branch 進行，命名為 `feat/<簡述>`。
- 完成後開 PR 合併至 main，PR merge 後刪除來源分支。
- 不直接 push 到 main。

## 已知問題

- `go vet` 在 `api/internal/types/types.go` 有 2 個既有問題（`ApiAuthorityInfo` 的 validate tag 語法）。
- `make test` 的路徑寫成 `/..`，不會遞迴執行測試。

## 尚未實作

多租戶（租戶、套餐、資料隔離）的後端仍在規劃階段，目前後端沒有任何租戶隔離。`api/desc/core/` 保留 tenant/plan/department 路由定義，但前端 `tenant` 應用不使用租戶與套餐功能。
