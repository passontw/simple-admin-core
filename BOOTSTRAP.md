# 骨架專案初始化

將此 repo 初始化成你自己的後台專案。以下 prompt 貼給 Claude Code 執行：

---

## 初始化 Prompt

將以下內容完整貼給 Claude Code（在專案根目錄開啟 Claude Code 後貼入）：

```
請依照下列步驟將此骨架專案初始化成可實際運行的專案。

請逐一提問，每個問題等我回答後再繼續：

1. 後台顯示名稱（會出現在左上角與瀏覽器標籤，例如「MyCompany Admin」）
2. Go module 路徑（go.mod 的 module 名稱，例如「github.com/yourorg/admin-core」）
3. PostgreSQL 主機（預設 127.0.0.1）
4. PostgreSQL 埠（預設 5432）
5. PostgreSQL 資料庫名稱（預設 simple_admin）
6. PostgreSQL 帳號
7. PostgreSQL 密碼
8. Redis 主機與埠（預設 127.0.0.1:6379）
9. 是否要自動產生 JWT_ACCESS_SECRET 和 RPC_AUTH_TOKEN？（輸入「是」自動產生，輸入「否」則請提供兩個值）

收集完所有答案後，請執行以下修改：

**後台名稱**
- frontend/packages/ui/src/layout/Sidebar.jsx：將「Simple Admin」改為輸入的名稱
- frontend/packages/ui/src/layout/AuthLayout.jsx：將兩處「Simple Admin」改為輸入的名稱
- frontend/apps/platform/index.html：將標題改為「{名稱} 平台管理」
- frontend/apps/tenant/index.html：將標題改為「{名稱} 租戶後台」
- frontend/packages/core/src/mock/seed.js：將 SYSTEM_VERSION 的「Simple Admin」改為輸入的名稱

**Go module 路徑**
- go.mod：將 module 名稱從「github.com/suyuan32/simple-admin-core」改為輸入的路徑
- 用 find 找出所有 .go 檔，將 import 路徑「github.com/suyuan32/simple-admin-core」全部替換為新路徑
- Makefile：將 LDFLAGS 裡的 module 路徑也一併替換

**後端設定（api/etc/core.yaml）**
- DatabaseConf.Host：填入 PostgreSQL 主機
- DatabaseConf.Port：填入 PostgreSQL 埠
- DatabaseConf.DBName：填入資料庫名稱
- DatabaseConf.Username：填入帳號
- DatabaseConf.Password：填入密碼
- I18nConf.Dir：改為 ""（空字串）

**後端設定（rpc/etc/core.yaml）**
- DatabaseConf.Host、Port、DBName、Username、Password：同上

**環境變數提示**
若選擇自動產生：用 openssl rand -hex 32 產生兩個值，分別輸出給我看，說明它們應設定為 JWT_ACCESS_SECRET 和 RPC_AUTH_TOKEN。
若選擇自行提供：確認兩個值都已取得。

**完成後請執行以下驗證：**
- go build ./... 確認後端可建置
- 列出修改過的檔案

修改完成後告訴我：啟動 docker compose、設定環境變數、執行 go run、呼叫 init/database 的完整步驟。
```

---

## 手動修改清單

如果不使用 Claude Code 自動化，以下是需要修改的位置：

### 後台名稱

| 檔案 | 搜尋 | 替換 |
|------|------|------|
| `frontend/packages/ui/src/layout/Sidebar.jsx:86` | `Simple Admin` | 你的名稱 |
| `frontend/packages/ui/src/layout/AuthLayout.jsx:12,78` | `Simple Admin` | 你的名稱 |
| `frontend/apps/platform/index.html:8` | `Simple Admin 平台管理` | 你的名稱 |
| `frontend/apps/tenant/index.html:8` | `Simple Admin 租戶後台` | 你的名稱 |
| `frontend/packages/core/src/mock/seed.js:11` | `Simple Admin` | 你的名稱 |

### Go module 路徑

```bash
# 替換 go.mod
sed -i '' 's|github.com/suyuan32/simple-admin-core|YOUR_MODULE_PATH|g' go.mod

# 替換所有 Go 檔案的 import
find . -name "*.go" -not -path "./vendor/*" \
  -exec sed -i '' 's|github.com/suyuan32/simple-admin-core|YOUR_MODULE_PATH|g' {} +

# 替換 Makefile
sed -i '' 's|github.com/suyuan32/simple-admin-core|YOUR_MODULE_PATH|g' Makefile
```

### 資料庫設定

在 `api/etc/core.yaml` 與 `rpc/etc/core.yaml` 填入：

```yaml
DatabaseConf:
  Host: 127.0.0.1
  Port: 5432
  DBName: your_db
  Username: your_user
  Password: your_password

I18nConf:
  Dir: ""
```

### 環境變數

```bash
export JWT_ACCESS_SECRET=$(openssl rand -hex 32)
export RPC_AUTH_TOKEN=$(openssl rand -hex 32)
```
