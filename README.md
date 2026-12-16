# simple-admin-passontw

以 [simple-admin-core](https://github.com/suyuan32/simple-admin-core) 為基礎精簡的後台骨架，保留 `api`、`rpc` 兩個服務，資料庫使用 PostgreSQL。已移除菜單、接口、令牌、職位、字典管理模組，只保留核心的使用者、角色、部門、OAuth、租戶、套餐功能。

## 架構

| 部分 | 目錄 | 技術 | 說明 |
|------|------|------|------|
| API | `api/` | go-zero REST | 埠 9100，JWT 與 Casbin 授權，透過 gRPC 呼叫 RPC |
| RPC | `rpc/` | go-zero zRPC、Ent、Casbin | 埠 9101，唯一存取資料庫的業務層 |
| 平台後台 | `frontend/apps/platform` | React 19、Vite、MUI 9、Redux Saga | 埠 5173 |
| 租戶後台 | `frontend/apps/tenant` | React 19、Vite、MUI 9、Redux Saga | 埠 5174 |
| 部署 | `deploy/docker-compose/` | Docker Compose | PostgreSQL 與 Redis |

請求流程：`handler → api logic → RPC client → rpc logic → Ent → PostgreSQL`。

前端目前使用 mock data，尚未串接後端。多租戶的後端仍在規劃階段。

## 目錄結構

```text
api/
  desc/            .api 定義，入口為 all.api
  internal/        handler、logic、middleware、svc、types
  etc/core.yaml    API 設定

rpc/
  core.proto       proto 入口
  desc/            分檔 proto 定義
  internal/        logic、server、svc、utils
  ent/schema/      資料模型（其餘為產生碼）
  etc/core.yaml    RPC 設定

frontend/
  apps/platform    平台後台：選單、路由、專屬畫面
  apps/tenant      租戶後台：選單、路由、專屬畫面
  packages/ui      主題、版面、純呈現元件
  packages/core    actions、reducers、sagas、apis、store、mock
  packages/features 兩個後台共用的畫面
```

前端依賴方向：`apps → features → core、ui`。

### 前端畫面分布

| 畫面 | 位置 |
|------|------|
| 第三方登入、租戶、套餐 | `apps/platform` |
| 租戶註冊、無權限 | `apps/tenant` |
| 登入、忘記密碼、使用者、角色、部門、個人資料 | `packages/features` |
| 儀表板 | 兩個 app 各自的 `screens/`，共用部分在 `packages/features` |

## 啟動後端

1. 啟動 PostgreSQL 與 Redis

```bash
docker compose -f deploy/docker-compose/postgresql_redis/docker-compose.yaml up -d
```

2. 設定 `api/etc/core.yaml` 與 `rpc/etc/core.yaml`：填入資料庫帳密，並將 `I18nConf.Dir` 改為 `""`。

3. 設定環境變數：

| 變數 | 說明 |
|------|------|
| `JWT_ACCESS_SECRET` | 簽發 JWT 的密鑰，至少 32 字元 |
| `RPC_AUTH_TOKEN` | API 呼叫 RPC 的共用權杖，兩個服務必須相同 |

以 `openssl rand -hex 32` 產生。

4. 啟動服務：

```bash
go run rpc/core.go -f rpc/etc/core.yaml
go run api/core.go -f api/etc/core.yaml
```

5. 首次啟動初始化資料庫：

```bash
curl http://localhost:9100/core/init/database
```

預設帳號：`admin`，預設密碼：`simple-admin`。

## 啟動前端

```bash
cd frontend
yarn install
yarn dev:platform   # 平台後台 http://localhost:5173
yarn dev:tenant     # 租戶後台 http://localhost:5174
```

## 常用指令

| 用途 | 指令 |
|------|------|
| 建置 | `go build ./...` |
| 靜態檢查 | `go vet ./...` |
| 產生 API 程式碼 | `make gen-api` |
| 產生 RPC 程式碼 | `make gen-rpc` |
| 產生 Ent 程式碼 | `make gen-ent` |
| 前端 lint | 在 `frontend/` 執行 `yarn lint` |

## API 回應格式

- 成功：HTTP 200，`{ "code": 0, "msg": "...", "data": ... }`
- 錯誤：`{ "code": N, "msg": "..." }`，HTTP 狀態由 code 決定（16=401、7=403、5=404 等）
- JWT 過期（code 16）或無權限（code 7）時，前端自動登出

## 初始化成新專案

將此 repo 客製化成你的專案，見 [BOOTSTRAP.md](BOOTSTRAP.md)。
