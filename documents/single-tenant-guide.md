# 單租戶啟動教學

本文件說明如何以單租戶模式啟動 simple-admin-core。單租戶模式適合單一企業內部使用，所有使用者共用同一個租戶空間（`tenant_id = 0`），不需要套餐與租戶管理功能。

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

編輯 `api/etc/core.yaml`：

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

ProjectConf:
  DefaultRoleId: 2
  DefaultRegisterHomePath: '/dashboard'
  DefaultDepartmentId: 1
  DefaultPositionId: 1
  RegisterVerify: disable    # 關閉公開註冊驗證（由管理員手動建立帳號）
  LoginVerify: captcha       # 登入需要驗證碼
  AllowInit: true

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

## 6. 登入與操作流程

### 6-1. 取得驗證碼

```bash
curl http://localhost:9100/captcha
```

回應：

```json
{
  "code": 0,
  "msg": "成功",
  "data": {
    "captchaId": "CnXXXXXXXXXXXXXXXXXX",
    "imgPath": "data:image/png;base64,..."
  }
}
```

將 `imgPath` 的 base64 解碼後顯示圖片，讀取其中的驗證碼文字。

### 6-2. 管理員登入

使用第 5 節的預設帳號密碼登入：

```bash
curl -X POST http://localhost:9100/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "simple-admin",
    "captchaId": "CnXXXXXXXXXXXXXXXXXX",
    "captcha": "12345"
  }'
```

> 單租戶模式不需要帶 `companyName`。

登入成功回應：

```json
{
  "code": 0,
  "msg": "登入成功",
  "data": {
    "userId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expire": 1700000000000
  }
}
```

取得 `token`，後續所有需要授權的請求帶上：

```
Authorization: Bearer <token>
```

### 6-3. 取得目前使用者資訊

```bash
curl http://localhost:9100/user/info \
  -H "Authorization: Bearer <token>"
```

### 6-4. 鎖定畫面解鎖

當前端出現鎖定畫面，使用者只需輸入密碼（不需重新取得驗證碼）：

```bash
curl -X POST http://localhost:9100/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "simple-admin",
    "captchaId": "",
    "captcha": "",
    "lockScreen": true
  }'
```

---

## 7. 角色與授權設定

單租戶模式下，所有角色與授權都在 `tenant_id = 0` 的命名空間下管理。

### 7-1. 建立角色

```bash
curl -X POST http://localhost:9100/role/create \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "編輯者",
    "code": "editor",
    "status": 1,
    "sort": 2,
    "remark": "可編輯內容"
  }'
```

`code` 為 Casbin 使用的主體識別碼，建立後不建議修改。

### 7-2. 設定角色的選單授權

```bash
curl -X POST http://localhost:9100/authority/menu \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "roleId": 3,
    "menuIds": [1, 2, 3, 10, 11]
  }'
```

### 7-3. 設定角色的 API 授權

```bash
curl -X POST http://localhost:9100/authority/api \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "roleCode": "editor",
    "apiIds": [1, 2, 3, 4]
  }'
```

### 7-4. 建立使用者

```bash
curl -X POST http://localhost:9100/user/create \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "bob",
    "password": "Password123",
    "nickname": "Bob",
    "email": "bob@example.com",
    "roleIds": [3],
    "status": 1
  }'
```

---

## 8. 選單管理

### 8-1. 建立選單

```bash
curl -X POST http://localhost:9100/menu/create \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "儀表板",
    "path": "/dashboard",
    "component": "dashboard/index",
    "sort": 1,
    "parentId": 0,
    "status": 1,
    "menuType": 1
  }'
```

### 8-2. 刪除選單（支援批次）

```bash
curl -X POST http://localhost:9100/menu/delete \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "ids": [10, 11, 12]
  }'
```

---

## 9. 常用 API 端點速查

| 功能 | 方法 | 路徑 | 是否需要登入 |
|------|------|------|------------|
| 取得驗證碼 | GET | `/captcha` | 否 |
| 登入 | POST | `/user/login` | 否 |
| 系統版本 | GET | `/version` | 否 |
| 取得使用者資訊 | GET | `/user/info` | 是 |
| 建立角色 | POST | `/role/create` | 是 |
| 更新角色 | PUT | `/role/update` | 是 |
| 查詢角色列表 | GET | `/role/list` | 是 |
| 設定角色選單授權 | POST | `/authority/menu` | 是 |
| 設定角色 API 授權 | POST | `/authority/api` | 是 |
| 建立選單 | POST | `/menu/create` | 是 |
| 刪除選單（批次） | POST | `/menu/delete` | 是 |
| 建立使用者 | POST | `/user/create` | 是 |
| 查詢使用者列表 | GET | `/user/list` | 是 |

---

## 10. 與多租戶模式的差異

| 項目 | 單租戶 | 多租戶 |
|------|--------|--------|
| 登入 `companyName` | 不需要 | 租戶使用者必填 |
| 使用者 username 唯一範圍 | 全域唯一 | 租戶內唯一 |
| 套餐（Plan）管理 | 不需要 | 需要先建立套餐 |
| 租戶（Tenant）管理 | 不需要 | 需要先建立租戶 |
| 功能開放控制 | 由角色授權決定 | 由套餐 + 角色授權決定 |

---

## 11. 常見問題

**Q: 啟動後呼叫 API 一直回 401**
A: 確認 `api/etc/core.yaml` 的 `Auth.AccessSecret` 至少 32 字元，且 JWT token 有帶在 `Authorization: Bearer <token>` header。

**Q: RPC 連線失敗 `connection refused`**
A: 確認 `CoreRpc.Target` 已改為 `dns:///localhost:9101`，且 RPC 程序已啟動。

**Q: 初始化資料庫後再次呼叫回 500**
A: 資料庫已初始化，重複呼叫會發生錯誤屬於正常行為，可在設定檔關閉 `AllowInit: false`。

**Q: 驗證碼一直回答錯誤**
A: 驗證碼只能使用一次，且有時效性。每次登入都需要重新呼叫 `/captcha` 取得新的 `captchaId`。
