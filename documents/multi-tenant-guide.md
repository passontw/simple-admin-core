# 多租戶啟動教學

本文件說明如何以多租戶模式啟動 simple-admin-core，讓多個企業共用同一套後端，各自擁有獨立的使用者、角色、選單授權與 API 授權。

---

## 前置需求

| 工具 | 版本需求 |
|------|----------|
| Go | 1.21 以上 |
| PostgreSQL | 14 以上 |
| Redis | 6 以上 |
| goctl | 1.10.1 |

---

## 1. 啟動基礎設施

進入 docker-compose 目錄，啟動 PostgreSQL 與 Redis：

```bash
cd deploy/docker-compose/postgresql_redis
docker compose up -d
```

確認服務正常：

```bash
docker compose ps
```

預設連線資訊：

| 項目 | 值 |
|------|----|
| PostgreSQL host | 127.0.0.1:5432 |
| PostgreSQL 資料庫 | simple_admin |
| PostgreSQL 密碼 | 123456 |
| Redis host | 127.0.0.1:6379 |

---

## 2. 設定 RPC 設定檔

編輯 `rpc/etc/core.yaml`，填入資料庫帳密：

```yaml
DatabaseConf:
  Type: postgres
  Host: 127.0.0.1
  Port: 5432
  DBName: simple_admin
  Username: postgres       # docker-compose 預設帳號
  Password: 123456
  MaxOpenConn: 100
  SSLMode: disable
  CacheTime: 5
```

---

## 3. 設定 API 設定檔

編輯 `api/etc/core.yaml`，填入資料庫帳密與 JWT 金鑰：

```yaml
Auth:
  AccessSecret: "your-secret-at-least-32-characters-long"
  AccessExpire: 259200

DatabaseConf:
  Type: postgres
  Host: 127.0.0.1
  Port: 5432
  DBName: simple_admin
  Username: postgres
  Password: 123456
  MaxOpenConn: 100
  SSLMode: disable
  CacheTime: 5

CoreRpc:
  Target: dns:///localhost:9101   # 本機開發改為直連
  Enabled: true
```

> `CoreRpc.Target` 預設為 k8s service。本機開發請改為 `dns:///localhost:9101`。

---

## 4. 啟動服務

開兩個終端機，分別啟動 RPC 與 API：

**終端機 A — RPC**

```bash
go run rpc/core.go -f rpc/etc/core.yaml
```

**終端機 B — API**

```bash
go run api/core.go -f api/etc/core.yaml
```

確認服務啟動：

```bash
# RPC 預設 port 9101
# API 預設 port 9100
curl http://localhost:9100/version
```

回應範例：
```json
{"code": 0, "msg": "成功", "data": {"version": "dev"}}
```

---

## 5. 初始化資料庫

服務第一次啟動時，呼叫初始化端點，自動建立資料表與預設資料（管理員帳號、預設角色、選單等）：

```bash
curl http://localhost:9100/core/init/database
```

初始化成功後，系統會建立以下預設帳號：

| 欄位 | 值 |
|------|----|
| 帳號（username） | `admin` |
| 密碼（password） | `simple-admin` |
| Email | `simple_admin@gmail.com` |
| 角色 | 超級管理員（role code: `001`） |

> 初始化完成後建議在 `api/etc/core.yaml` 將 `AllowInit: false`，防止重複初始化。
> 正式上線前請立即修改預設密碼。

---

## 6. 多租戶操作流程

### 6-1. 以超級管理員登入

使用第 5 節的預設帳號密碼登入。先取得驗證碼：

```bash
curl http://localhost:9100/captcha
```

回應會帶回 `captchaId` 與 base64 圖片，將圖片解碼後輸入驗證碼文字。

登入：

```bash
curl -X POST http://localhost:9100/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "simple-admin",
    "captchaId": "<從 captcha 取得的 ID>",
    "captcha": "<驗證碼文字>"
  }'
```

取得回應中的 `token`，後續帶在 `Authorization: Bearer <token>` header。

### 6-2. 建立套餐（Plan）

套餐定義租戶可使用的選單與 API 功能集合，建立前先確認選單 ID 與 API ID。

```bash
curl -X POST http://localhost:9100/plan/create \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "標準版",
    "status": 1
  }'
```

### 6-3. 設定套餐的選單授權

```bash
curl -X POST http://localhost:9100/authority/menu/plan \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "planId": 1,
    "menuIds": [1, 2, 3, 10, 11]
  }'
```

### 6-4. 設定套餐的 API 授權

```bash
curl -X POST http://localhost:9100/authority/api/plan \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "planId": 1,
    "apiIds": [1, 2, 3, 4]
  }'
```

### 6-5. 建立租戶

```bash
curl -X POST http://localhost:9100/tenant/create \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Acme Corp",
    "planId": 1,
    "status": 1
  }'
```

記錄回傳的 `id`，即為 `tenantId`。

### 6-6. 建立租戶使用者

在多租戶模式下，`companyName` 決定使用者屬於哪個租戶。建立使用者時需確認 `tenantId` 已設定（透過管理介面或直接 RPC）。

租戶使用者的 username 在同一租戶範圍內唯一（不同租戶可重複）。

### 6-7. 租戶使用者登入

租戶使用者登入時需帶 `companyName`，系統依此找到對應的租戶：

```bash
curl -X POST http://localhost:9100/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "alice",
    "password": "mypassword",
    "captchaId": "<captchaId>",
    "captcha": "<captcha>",
    "companyName": "Acme Corp"
  }'
```

未帶 `companyName` 則視為平台管理員帳號（`tenant_id = 0`）。

### 6-8. 鎖定畫面解鎖

當前端出現鎖定畫面，使用者只需輸入密碼（不需重新取得驗證碼）：

```bash
curl -X POST http://localhost:9100/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "alice",
    "password": "mypassword",
    "captchaId": "",
    "captcha": "",
    "companyName": "Acme Corp",
    "lockScreen": true
  }'
```

---

## 7. 資料隔離說明

| 資源 | 隔離方式 |
|------|----------|
| 使用者 | `tenant_id` 欄位，username 在租戶內唯一 |
| 角色 | `tenant_id` 欄位 |
| 選單授權 | 由套餐（Plan）的選單列表控制 |
| API 授權 | 由套餐（Plan）的 API 列表控制 |
| 企業名稱 | 由 `sys_tenants.name` 提供，登入 JWT 帶入 |

---

## 8. 常用 API 端點速查

| 功能 | 方法 | 路徑 |
|------|------|------|
| 取得驗證碼 | GET | `/captcha` |
| 登入 | POST | `/user/login` |
| 取得使用者資訊 | GET | `/user/info` |
| 系統版本 | GET | `/version` |
| 建立租戶 | POST | `/tenant/create` |
| 更新租戶 | PUT | `/tenant/update` |
| 刪除租戶 | DELETE | `/tenant/delete` |
| 查詢租戶列表 | GET | `/tenant/list` |
| 建立套餐 | POST | `/plan/create` |
| 設定套餐選單授權 | POST | `/authority/menu/plan` |
| 查詢套餐選單授權 | GET | `/authority/menu/plan/list` |
| 設定套餐 API 授權 | POST | `/authority/api/plan` |
| 查詢套餐 API 授權 | GET | `/authority/api/plan/list` |

---

## 9. 常見問題

**Q: 啟動後呼叫 API 一直回 401**
A: 確認 `api/etc/core.yaml` 的 `Auth.AccessSecret` 至少 32 字元，且 JWT token 有帶在 `Authorization: Bearer <token>` header。

**Q: RPC 連線失敗 `connection refused`**
A: 確認 `CoreRpc.Target` 已改為 `dns:///localhost:9101`，且 RPC 程序已啟動。

**Q: 初始化資料庫後再次呼叫回 500**
A: 資料庫已初始化，重複呼叫會發生錯誤屬於正常行為，可在設定檔關閉 `AllowInit: false`。

**Q: 租戶使用者登入沒帶 `companyName` 卻登入成功**
A: 若平台管理員帳號也叫同一個 username（`tenant_id = 0`），系統會找到該帳號。多租戶環境建議平台管理員與租戶帳號使用不同 username 命名規則。
