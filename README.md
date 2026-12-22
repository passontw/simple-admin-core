# simple-admin-passontw 後端骨架

以 [simple-admin-core](https://github.com/suyuan32/simple-admin-core) 為基礎精簡的後端骨架，保留 `api`（REST）與 `rpc`（gRPC）兩個服務，資料庫使用 PostgreSQL。

## 初始化新專案

將以下 prompt 貼給 Claude Code，在專案根目錄執行：

```
請依照下列步驟將此後端骨架初始化成可實際運行的專案。

請逐一提問，每個問題等我回答後再繼續：

1. Go module 路徑（go.mod 的 module 名稱，例如「github.com/yourorg/admin-core」）
2. PostgreSQL 主機（預設 127.0.0.1）
3. PostgreSQL 埠（預設 5432）
4. PostgreSQL 資料庫名稱（預設 simple_admin）
5. PostgreSQL 帳號
6. PostgreSQL 密碼
7. Redis 主機與埠（預設 127.0.0.1:6379）
8. 是否要自動產生 JWT_ACCESS_SECRET 和 RPC_AUTH_TOKEN？（輸入「是」自動產生，輸入「否」則請提供兩個值）

收集完所有答案後，請執行以下修改：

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
- CacheConf[0].Host：填入 Redis 主機與埠

**後端設定（rpc/etc/core.yaml）**
- DatabaseConf.Host、Port、DBName、Username、Password：同上
- CacheConf[0].Host：同上

**環境變數提示**
若選擇自動產生：用 openssl rand -hex 32 產生兩個值，分別輸出給我看，說明它們應設定為 JWT_ACCESS_SECRET 和 RPC_AUTH_TOKEN。
若選擇自行提供：確認兩個值都已取得。

**完成後請執行以下驗證：**
- go build ./... 確認後端可建置
- 列出修改過的檔案

修改完成後告訴我：啟動 docker compose、設定環境變數、執行 go run、呼叫 init/database 的完整步驟。
```
