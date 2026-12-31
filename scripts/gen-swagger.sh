#!/usr/bin/env bash
# 為 backend/api、backend/web-api、backend/app-api 產生 swagger.json（Swagger UI 用的 OpenAPI 文件）。
# 需求：goctl、goctl-swagger（go install github.com/zeromicro/goctl-swagger@latest）。
set -euo pipefail

cd "$(dirname "$0")/.."
BACKEND=backend

gen() { # gen <服務目錄>
  local svc="$1"
  local desc="$BACKEND/$svc/desc"
  local out="$BACKEND/$svc/swagger"
  [ -f "$desc/all.api" ] || return 0
  mkdir -p "$out"

  # web-api/desc/core/authority.api 的 ApiAuthorityInfo.Path 欄位用了 `validate="required,max=80"`
  # （應為 `validate:"required,max=80"`，屬於既有已知問題，見 CLAUDE.md「已知問題」，修改會改變驗證行為，不在此處理）。
  # goctl-swagger 內建的舊版 goctl 剖析器遇到這個格式會直接 panic，因此只在產生 swagger.json 用的暫存副本上修正語法，
  # 不異動實際的 desc 來源檔案與驗證行為。
  local src="$desc"
  if [ "$svc" = "web-api" ]; then
    src="$(mktemp -d)"
    trap 'rm -rf "$src"' RETURN
    cp -R "$desc/." "$src"
    sed -i.bak \
      -e 's/validate="required,max=80"/validate:"required,max=80"/' \
      -e 's/validate="required,min=3,max=4"/validate:"required,min=3,max=4"/' \
      "$src/core/authority.api"
    rm -f "$src/core/authority.api.bak"
  fi

  goctl api plugin -plugin 'goctl-swagger="swagger -filename swagger.json"' -api "$src/all.api" -dir "$out"
  echo "已產生 $out/swagger.json"
}

gen api
gen web-api
gen app-api
