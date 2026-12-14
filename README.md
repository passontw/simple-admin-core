# simple-admin-passontw

以 [simple-admin-core](https://github.com/suyuan32/simple-admin-core) 為基礎，只保留 `api`、`rpc` 兩個服務，資料庫使用 PostgreSQL。
目錄結構、Makefile、commit 規範（conventional commits，見 `.chglog`）與官方一致。

## 架構

共有兩個後台（平台營運、租戶），共用同一套後端。

| 部分 | 目錄 | 技術 | 說明 |
|------|------|------|------|
| API | `api/` | go-zero REST | 埠 9100，JWT 與 Casbin 授權，透過 gRPC 呼叫 RPC |
| RPC | `rpc/` | go-zero zRPC、Ent、Casbin | 埠 9101，唯一存取資料庫的業務層 |
| 平台後台 | `frontend/apps/platform` | React、Vite、MUI、Redux Saga | 埠 5173，平台營運使用 |
| 租戶後台 | `frontend/apps/tenant` | React、Vite、MUI、Redux Saga | 埠 5174，功能依套餐開放 |
| 部署 | `deploy/docker-compose/` | Docker Compose | PostgreSQL 與 Redis |

請求流程：`handler -> api logic -> RPC client -> rpc logic -> Ent`。

前端目前使用 mock data，尚未串接後端。後端尚未實作多租戶，租戶與套餐只存在於前端的 mock data。

### 前端目錄

`apps/` 是可啟動的網站，`packages/` 是兩個後台共用的程式。

```text
frontend/
  apps/platform     平台後台的選單、路由與專屬畫面
  apps/tenant       租戶後台的選單、路由與專屬畫面
  packages/ui       主題、版面、表格、表單、對話框，只負責顯示
  packages/core     actions、reducers、sagas、apis、store、mock
  packages/features 兩個後台共用的畫面
```

依賴方向：`apps -> features -> core、ui`。`core` 與 `ui` 互不依賴。

| 畫面 | 位置 |
|------|------|
| 租戶、套餐、選單、API、字典、第三方登入、Token | `apps/platform` |
| 租戶註冊、無權限 | `apps/tenant` |
| 登入、忘記密碼、使用者、角色、部門、職位、個人資料 | `packages/features` |
| 儀表板 | 兩個 app 各自的 `screens/`，共用部分在 `packages/features` |

### API 回應格式

- 成功：HTTP 200 `{ code: 0, msg, data }`
- 錯誤：`{ code, msg }`，HTTP 狀態碼依 code 對應

詳見 `CLAUDE.md`。

## 啟動後端

1. `docker compose -f deploy/docker-compose/postgresql_redis/docker-compose.yaml up -d`
2. 設定 `rpc/etc/core.yaml` 與 `api/etc/core.yaml` 的資料庫帳密，並將 `api/etc/core.yaml` 的 `I18nConf.Dir` 改為 `""`
3. 設定環境變數，缺值或少於 32 字元時服務會啟動失敗：

   | 變數 | 需要的服務 | 用途 |
   |------|------------|------|
   | `JWT_ACCESS_SECRET` | API | 簽發與驗證 JWT 的密鑰，更換後已簽發的 JWT 全部失效 |
   | `RPC_AUTH_TOKEN` | API、RPC | API 呼叫 RPC 的共用權杖，兩個服務必須設定相同的值 |

   以 `openssl rand -hex 32` 產生。值會代入 YAML 雙引號字串，不可含 `"` 或 `\`。不要設定 `AUTH_SECRET`，go-zero 會以它覆蓋 `JWT_ACCESS_SECRET`。
4. `go run rpc/core.go -f rpc/etc/core.yaml`
5. `go run api/core.go -f api/etc/core.yaml`
6. 首次啟動呼叫 `GET /core/init/database` 初始化資料庫

## 啟動前端

在 `frontend/` 執行 `yarn install`，再執行 `yarn dev:platform` 或 `yarn dev:tenant`。

## 與官方的差異

- `DatabaseConf.Type` 改為 `postgres`，埠 5432
- docker-compose 的環境變數改為 `POSTGRESQL_DATABASE`
- 前端見 `frontend/README.md`（由 react-skelton 產生）

