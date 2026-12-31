SHELL := /bin/bash

LOAD_ENV := set -a; . ./backend/.env; set +a;
DB_URL = postgres://$$DB_USER:$$DB_PASSWORD@$$DB_HOST:$$DB_PORT/$$DB_NAME?sslmode=$$DB_SSLMODE

comma := ,
space := $(subst ,, )
SURFACES := $(subst $(space),$(comma),$(strip $(if $(wildcard backend/web-api),web) $(if $(wildcard backend/app-api),app)))

.PHONY: help
help: ## 列出所有指令
	@grep -hE '^[a-zA-Z0-9_-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  %-14s %s\n", $$1, $$2}'

.PHONY: infra-up
infra-up: ## 以 docker compose 啟動 PostgreSQL 與 Redis
	docker compose --env-file backend/.env -f deploy/docker-compose.yml up -d --wait

.PHONY: infra-down
infra-down: ## 停止 PostgreSQL 與 Redis（保留資料）
	docker compose --env-file backend/.env -f deploy/docker-compose.yml down

.PHONY: migrate
migrate: ## 套用資料庫 migration（Atlas）
	@$(LOAD_ENV) atlas migrate apply --dir file://backend/migrations --url "$(DB_URL)"

.PHONY: seed
seed: ## 寫入初始資料（依已安裝的前端：web / app）
	@$(LOAD_ENV) cd backend && go run ./cmd/seed --surface $(SURFACES)

.PHONY: setup
setup: infra-up migrate seed ## 啟動基礎服務、migration、初始資料

.PHONY: dev
dev: ## 啟動後端服務（背景執行，log 在 .run/log）
	scripts/dev.sh start

.PHONY: stop
stop: ## 停止後端服務
	scripts/dev.sh stop

.PHONY: status
status: ## 後端服務狀態
	scripts/dev.sh status

.PHONY: dev-web
dev-web: ## 啟動網頁前端開發伺服器
	cd web && yarn dev

.PHONY: dev-app
dev-app: ## 啟動 App 開發伺服器（Expo）
	cd app && yarn start

.PHONY: swagger
swagger: ## 產生 api、web-api、app-api 的 swagger.json（需先安裝 goctl-swagger）
	scripts/gen-swagger.sh

.PHONY: build
build: ## 建置後端與前端
	cd backend && go build ./...
	@if [ -d web ]; then cd web && yarn build; fi

.PHONY: test
test: ## 執行後端與前端單元測試
	cd backend && go test ./...
	@if [ -d web ]; then cd web && yarn test; fi
	@if [ -d app ]; then cd app && yarn test --watchAll=false; fi

.PHONY: e2e-web
e2e-web: dev ## 執行網頁 E2E（Playwright）
	cd e2e/web && npx playwright test

.PHONY: e2e-app
e2e-app: dev ## 執行 App E2E（Maestro，需先在模擬器安裝 App）
	@set -a; . ./e2e/app/.env; set +a; \
	for flow in smoke regression; do \
		maestro test -e APP_ID="$$APP_ID" -e TEST_USERNAME="$$TEST_USERNAME" -e TEST_PASSWORD="$$TEST_PASSWORD" e2e/app/flows/$$flow.yaml || exit 1; \
	done
