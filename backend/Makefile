# Custom configuration | 独立配置
# Service name | 项目名称
SERVICE=Core
# Service name in specific style | 项目经过style格式化的名称
SERVICE_STYLE=core
# Service name in lowercase | 项目名称全小写格式
SERVICE_LOWER=core
# Service name in snake format | 项目名称下划线格式
SERVICE_SNAKE=core
# Service name in snake format | 项目名称短杠格式
SERVICE_DASH=core
# Web API directory | 網頁前端 API 目錄
WEB_API_DIR=web-api

# The project version, if you don't use git, you should set it manually | 项目版本，如果不使用git请手动设置
VERSION=$(shell git describe --tags --always)

# The project file name style | 项目文件命名风格
PROJECT_STYLE=go_zero

# Whether to use i18n | 是否启用 i18n
PROJECT_I18N=true

# Ent enabled features | Ent 启用的官方特性
ENT_FEATURE=sql/execquery,intercept,sql/modifier

# The arch of the build | 构建的架构
GOARCH=amd64

# ---- You may not need to modify the codes below | 下面的代码大概率不需要更改 ----

GO ?= go
GOFMT ?= gofmt "-s"
GOFILES := $(shell find . -name "*.go")
LDFLAGS := -s -w -X github.com/suyuan32/simple-admin-core/web-api/internal/config.AppVersion=$(VERSION)

.PHONY: test
test: # Run test for the project | 运行项目测试
	go test -v --cover ./internal/...
	go test -v --cover ./$(WEB_API_DIR)/internal/...
	go test -v --cover ./rpc/internal/...

.PHONY: fmt
fmt: # Format the codes | 格式化代码
	$(GOFMT) -w $(GOFILES)

.PHONY: lint
lint: # Run go linter | 运行代码错误分析
	golangci-lint run -D staticcheck

.PHONY: tools
tools: # Install the necessary tools | 安装必要的工具
	$(GO) install github.com/golangci/golangci-lint/cmd/golangci-lint@latest
	$(GO) install github.com/go-swagger/go-swagger/cmd/swagger@latest

.PHONY: docker
docker: # Build the docker image | 构建 docker 镜像
	docker build -f Dockerfile-web-api -t ${DOCKER_USERNAME}/$(SERVICE_DASH)-web-api:${VERSION} .
	docker build -f Dockerfile-rpc -t ${DOCKER_USERNAME}/$(SERVICE_DASH)-rpc:${VERSION} .
	@echo "Build docker successfully"

.PHONY: publish-docker
publish-docker: # Publish docker image | 发布 docker 镜像
	echo "${DOCKER_PASSWORD}" | docker login --username ${DOCKER_USERNAME} --password-stdin https://${REPO}
	docker push ${DOCKER_USERNAME}/$(SERVICE_DASH)-rpc:${VERSION}
	docker push ${DOCKER_USERNAME}/$(SERVICE_DASH)-web-api:${VERSION}
	@echo "Publish docker successfully"

.PHONY: gen-web-api
gen-web-api: # Generate web API files | 生成 API 的代码
	goctls api go --api ./$(WEB_API_DIR)/desc/all.api --dir ./$(WEB_API_DIR) --trans_err=true --style=$(PROJECT_STYLE)
	goctls api swagger --filename=$(SERVICE_STYLE) --dir=./ --api=./$(WEB_API_DIR)/desc/all.api --makefile=./Makefile
	@echo "Generate web API files successfully"

.PHONY: gen-rpc
gen-rpc: # Generate RPC files from proto | 生成 RPC 的代码
	goctls rpc protoc ./rpc/$(SERVICE_STYLE).proto --style=$(PROJECT_STYLE) --go_out=./rpc/types --go-grpc_out=./rpc/types --zrpc_out=./rpc --style=$(PROJECT_STYLE)
	@echo "Generate RPC files successfully"

.PHONY: gen-ent
gen-ent: # Generate Ent codes | 生成 Ent 的代码
	go run -mod=mod entgo.io/ent/cmd/ent generate --template glob="./rpc/ent/template/*.tmpl" ./rpc/ent/schema --feature $(ENT_FEATURE)
	@echo "Generate Ent files successfully"

.PHONY: gen-rpc-ent-logic
gen-rpc-ent-logic: # Generate logic code from Ent, need model and group params | 根据 Ent 生成逻辑代码, 需要设置 model 和 group
	goctls rpc ent --schema=./rpc/ent/schema --style=$(PROJECT_STYLE) --import_prefix=/rpc --service_name=$(SERVICE) --project_name=$(SERVICE_STYLE) -o=./rpc --model=$(model) --group=$(group) --i18n=$(PROJECT_I18N) --proto_out=./rpc/desc/$(shell echo $(model) | tr A-Z a-z).proto --overwrite=true
	@echo "Generate logic codes from Ent successfully"

.PHONY: build-win
build-win: # Build project for Windows | 构建Windows下的可执行文件
	env CGO_ENABLED=0 GOOS=windows GOARCH=$(GOARCH) go build -ldflags "$(LDFLAGS)" -trimpath -o $(SERVICE_STYLE)_rpc.exe ./rpc/$(SERVICE_STYLE).go
	env CGO_ENABLED=0 GOOS=windows GOARCH=$(GOARCH) go build -ldflags "$(LDFLAGS)" -trimpath -o $(SERVICE_STYLE)_web_api.exe ./$(WEB_API_DIR)/$(SERVICE_STYLE).go
	@echo "Build project for Windows successfully"

.PHONY: build-mac
build-mac: # Build project for MacOS | 构建MacOS下的可执行文件
	env CGO_ENABLED=0 GOOS=darwin GOARCH=$(GOARCH) go build -ldflags "$(LDFLAGS)" -trimpath -o $(SERVICE_STYLE)_rpc ./rpc/$(SERVICE_STYLE).go
	env CGO_ENABLED=0 GOOS=darwin GOARCH=$(GOARCH) go build -ldflags "$(LDFLAGS)" -trimpath -o $(SERVICE_STYLE)_web_api ./$(WEB_API_DIR)/$(SERVICE_STYLE).go
	@echo "Build project for MacOS successfully"

.PHONY: build-linux
build-linux: # Build project for Linux | 构建Linux下的可执行文件
	env CGO_ENABLED=0 GOOS=linux GOARCH=$(GOARCH) go build -ldflags "$(LDFLAGS)" -trimpath -o $(SERVICE_STYLE)_rpc ./rpc/$(SERVICE_STYLE).go
	env CGO_ENABLED=0 GOOS=linux GOARCH=$(GOARCH) go build -ldflags "$(LDFLAGS)" -trimpath -o $(SERVICE_STYLE)_web_api ./$(WEB_API_DIR)/$(SERVICE_STYLE).go
	@echo "Build project for Linux successfully"

.PHONY: dev-rpc
dev-rpc: # Run RPC service with .env | 以 .env 啟動 RPC 服務
	set -a; . ./.env; set +a; go run ./rpc/$(SERVICE_STYLE).go -f rpc/etc/$(SERVICE_STYLE).yaml

.PHONY: dev-web-api
dev-web-api: # Run web API service with .env | 以 .env 啟動網頁 API 服務
	set -a; . ./.env; set +a; go run ./$(WEB_API_DIR)/$(SERVICE_STYLE).go -f $(WEB_API_DIR)/etc/$(SERVICE_STYLE).yaml

.PHONY: help
help: # Show help | 显示帮助
	@grep -E '^[a-zA-Z0-9 -]+:.*#'  Makefile | sort | while read -r l; do printf "\033[1;32m$$(echo $$l | cut -f 1 -d':')\033[00m:$$(echo $$l | cut -f 2- -d'#')\n"; done

.PHONY: migrate-diff
migrate-diff: # Generate a migration from the Ent schema, need name param, ATLAS_DEV_URL must point to a scratch database | 由 Ent schema 產生 migration，需要設定 name，ATLAS_DEV_URL 須指向暫存資料庫
	atlas migrate diff $(name) --env local

.PHONY: migrate-apply
migrate-apply: # Apply migrations to the database in .env | 套用 migration 到 .env 設定的資料庫
	set -a; . ./.env; set +a; atlas migrate apply --env local --url "postgres://$$DB_USER:$$DB_PASSWORD@$$DB_HOST:$$DB_PORT/$$DB_NAME?sslmode=$$DB_SSLMODE"

.PHONY: migrate-status
migrate-status: # Show the migration status of the database in .env | 查看 .env 設定的資料庫 migration 狀態
	set -a; . ./.env; set +a; atlas migrate status --env local --url "postgres://$$DB_USER:$$DB_PASSWORD@$$DB_HOST:$$DB_PORT/$$DB_NAME?sslmode=$$DB_SSLMODE"

APP_API_DIR=app-api
BASE_API_DIR=api
WS_DIR=ws

.PHONY: dev-app-api
dev-app-api: # Run app API service with .env | 以 .env 啟動 App API 服務
	set -a; . ./.env; set +a; go run ./$(APP_API_DIR)/$(SERVICE_STYLE).go -f $(APP_API_DIR)/etc/$(SERVICE_STYLE).yaml

.PHONY: dev-api
dev-api: # Run base API service with .env | 以 .env 啟動基礎 API 服務
	set -a; . ./.env; set +a; go run ./$(BASE_API_DIR)/$(SERVICE_STYLE).go -f $(BASE_API_DIR)/etc/$(SERVICE_STYLE).yaml

.PHONY: dev-ws
dev-ws: # Run WebSocket service with .env | 以 .env 啟動 WebSocket 服務
	set -a; . ./.env; set +a; go run ./$(WS_DIR)/$(SERVICE_STYLE).go -f $(WS_DIR)/etc/$(SERVICE_STYLE).yaml

.PHONY: gen-app-api
gen-app-api: # Generate app API files | 生成 App API 的代碼
	goctls api go --api ./$(APP_API_DIR)/desc/all.api --dir ./$(APP_API_DIR) --trans_err=true --style=$(PROJECT_STYLE)
	@echo "Generate app API files successfully"

.PHONY: gen-api
gen-api: # Generate base API files | 生成基礎 API 的代碼
	goctls api go --api ./$(BASE_API_DIR)/desc/all.api --dir ./$(BASE_API_DIR) --style=$(PROJECT_STYLE)
	@echo "Generate base API files successfully"

.PHONY: build-linux-app-api
build-linux-app-api: # Build app API for Linux | 構建 Linux 下的 App API 可執行文件
	env CGO_ENABLED=0 GOOS=linux GOARCH=$(GOARCH) go build -ldflags "-s -w -X github.com/suyuan32/simple-admin-core/app-api/internal/config.AppVersion=$(VERSION)" -trimpath -o $(SERVICE_STYLE)_app_api ./$(APP_API_DIR)/$(SERVICE_STYLE).go

.PHONY: build-linux-api
build-linux-api: # Build base API for Linux | 構建 Linux 下的基礎 API 可執行文件
	env CGO_ENABLED=0 GOOS=linux GOARCH=$(GOARCH) go build -ldflags "-s -w -X github.com/suyuan32/simple-admin-core/api/internal/config.AppVersion=$(VERSION)" -trimpath -o $(SERVICE_STYLE)_api ./$(BASE_API_DIR)/$(SERVICE_STYLE).go

.PHONY: build-linux-ws
build-linux-ws: # Build WebSocket service for Linux | 構建 Linux 下的 WebSocket 服務可執行文件
	env CGO_ENABLED=0 GOOS=linux GOARCH=$(GOARCH) go build -ldflags "-s -w" -trimpath -o $(SERVICE_STYLE)_ws ./$(WS_DIR)/$(SERVICE_STYLE).go

.PHONY: docker-app-api
docker-app-api: build-linux-app-api # Build the app API docker image | 構建 App API 的 docker 鏡像
	docker build -f Dockerfile-app-api -t ${DOCKER_USERNAME}/$(SERVICE_DASH)-app-api:${VERSION} .

.PHONY: docker-api
docker-api: build-linux-api # Build the base API docker image | 構建基礎 API 的 docker 鏡像
	docker build -f Dockerfile-api -t ${DOCKER_USERNAME}/$(SERVICE_DASH)-api:${VERSION} .

.PHONY: docker-ws
docker-ws: build-linux-ws # Build the WebSocket docker image | 構建 WebSocket 服務的 docker 鏡像
	docker build -f Dockerfile-ws -t ${DOCKER_USERNAME}/$(SERVICE_DASH)-ws:${VERSION} .
