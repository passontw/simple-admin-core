# simple-admin-passontw

以 [simple-admin-core](https://github.com/suyuan32/simple-admin-core) 為基礎，只保留 `api`、`rpc` 兩個服務，資料庫使用 PostgreSQL。
目錄結構、Makefile、commit 規範（conventional commits，見 `.chglog`）與官方一致。

## 啟動

1. `docker compose -f deploy/docker-compose/postgresql_redis/docker-compose.yaml up -d`
2. 設定 `rpc/etc/core.yaml` 與 `api/etc/core.yaml` 的資料庫帳密
3. `go run rpc/core.go -f rpc/etc/core.yaml`
4. `go run api/core.go -f api/etc/core.yaml`

## 與官方的差異

- `DatabaseConf.Type` 改為 `postgres`，埠 5432
- docker-compose 的環境變數改為 `POSTGRESQL_DATABASE`
- 前端見 `frontend/README.md`（由 react-skelton 產生）
