#!/usr/bin/env bash
# 專案初始化指令：依選擇的組合，從本範本產生一個新的 monorepo 專案。
# 用法：./init.sh [選項]，不帶選項時進入互動模式。完整說明見 documents/init.md。
set -euo pipefail

TEMPLATE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TEMPLATE_MODULE="github.com/suyuan32/simple-admin-core"
TEMPLATE_BUNDLE_ID="com.example.simpleadmin"
TEMPLATE_APP_SLUG="simple-admin-app"
TEMPLATE_APP_SCHEME="simpleadmin"

NAME="" OUT="" MODULE="" MODE="" BACKEND=""
DB_HOST="" DB_PORT="" DB_NAME="" DB_USER="" DB_PASSWORD=""
REDIS_ADDR="" REDIS_PASSWORD=""
BUNDLE_ID=""
EXTRA_BACKEND_SERVICES="" EXTRA_WEB_SERVICES="" EXTRA_APP_SERVICES=""
EXTRA_BACKEND="" EXTRA_WEB="" EXTRA_APP=""
INSTALL=1
ASSUME_YES=0
GIT_INIT=1

usage() {
  cat <<'USAGE'
用法：./init.sh [選項]

  --name <名稱>            專案名稱（小寫英數與連字號）
  --out <目錄>             輸出目錄（預設：與本範本同層的 <名稱>）
  --module <路徑>          Go module 路徑（預設：github.com/example/<名稱>）
  --mode <組合>            none | web | app | web+app | web-only | app-only
                           web-only／app-only 為純前端，不含任何後端服務
  --backend <服務>         mode=none 時的後端：api | grpc | websocket
  --db-host <主機>         PostgreSQL 主機（預設 127.0.0.1）
  --db-port <埠>           PostgreSQL 埠（預設 5432）
  --db-name <名稱>         資料庫名稱（預設 <名稱>，連字號轉底線）
  --db-user <帳號>         資料庫帳號（預設 postgres）
  --db-password <密碼>     資料庫密碼（預設隨機產生）
  --redis-addr <位址>      Redis 位址（預設 127.0.0.1:6379）
  --redis-password <密碼>  Redis 密碼（預設隨機產生）
  --bundle-id <識別碼>     App 的 bundle identifier / package（預設 com.example.<名稱>）
  --backend-service <名稱> 新增一個額外的 backend 服務（可重複指定），資料夾為 backend/<名稱>，不填名稱則用 basic-service
  --web-service <名稱>     新增一個額外的 web 服務（可重複指定，須先選含 web 的 mode），資料夾為 web/<名稱>
  --app-service <名稱>     新增一個額外的 app 服務（可重複指定，須先選含 app 的 mode），資料夾為 app/<名稱>
  --no-install             不安裝相依套件
  --no-git                 不建立 git repo
  -y, --yes                非互動：未提供的選項一律用預設值
  -h, --help               顯示說明
USAGE
}

die() { echo "錯誤：$*" >&2; exit 1; }

while [ $# -gt 0 ]; do
  case "$1" in
    --name) NAME="${2:-}"; shift 2 ;;
    --out) OUT="${2:-}"; shift 2 ;;
    --module) MODULE="${2:-}"; shift 2 ;;
    --mode) MODE="${2:-}"; shift 2 ;;
    --backend) BACKEND="${2:-}"; shift 2 ;;
    --db-host) DB_HOST="${2:-}"; shift 2 ;;
    --db-port) DB_PORT="${2:-}"; shift 2 ;;
    --db-name) DB_NAME="${2:-}"; shift 2 ;;
    --db-user) DB_USER="${2:-}"; shift 2 ;;
    --db-password) DB_PASSWORD="${2:-}"; shift 2 ;;
    --redis-addr) REDIS_ADDR="${2:-}"; shift 2 ;;
    --redis-password) REDIS_PASSWORD="${2:-}"; shift 2 ;;
    --bundle-id) BUNDLE_ID="${2:-}"; shift 2 ;;
    --backend-service) EXTRA_BACKEND_SERVICES="$EXTRA_BACKEND_SERVICES ${2:-}"; shift 2 ;;
    --web-service) EXTRA_WEB_SERVICES="$EXTRA_WEB_SERVICES ${2:-}"; shift 2 ;;
    --app-service) EXTRA_APP_SERVICES="$EXTRA_APP_SERVICES ${2:-}"; shift 2 ;;
    --no-install) INSTALL=0; shift ;;
    --no-git) GIT_INIT=0; shift ;;
    -y|--yes) ASSUME_YES=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) usage >&2; die "未知的選項：$1" ;;
  esac
done

INTERACTIVE=0
if [ "$ASSUME_YES" -eq 0 ] && [ -t 0 ]; then INTERACTIVE=1; fi

ask() { # ask <變數名> <提示> <預設值>
  local var="$1" prompt="$2" default="$3" reply
  if [ -n "${!var}" ]; then return 0; fi
  if [ "$INTERACTIVE" -eq 1 ]; then
    read -r -p "$prompt [$default]: " reply
    printf -v "$var" '%s' "${reply:-$default}"
  else
    printf -v "$var" '%s' "$default"
  fi
}

choose() { # choose <變數名> <提示> <選項...>，第一個選項為預設
  local var="$1" prompt="$2" reply i=1 opt
  shift 2
  if [ -n "${!var}" ]; then return 0; fi
  if [ "$INTERACTIVE" -eq 1 ]; then
    echo "$prompt"
    for opt in "$@"; do echo "  $i) $opt"; i=$((i + 1)); done
    read -r -p "請輸入編號 [1]: " reply
    reply="${reply:-1}"
    [[ "$reply" =~ ^[0-9]+$ ]] && [ "$reply" -ge 1 ] && [ "$reply" -le "$#" ] || die "無效的選擇：$reply"
    printf -v "$var" '%s' "${!reply}"
  else
    printf -v "$var" '%s' "$1"
  fi
}

random_hex() { openssl rand -hex "$1"; }
random_alnum() { LC_ALL=C tr -dc 'A-Za-z0-9' </dev/urandom | head -c "$1" || true; }

sedi() {
  if sed --version >/dev/null 2>&1; then sed -i "$@"; else sed -i '' "$@"; fi
}

escape_sed() { printf '%s' "$1" | sed -e 's/[\/&|]/\\&/g'; }

replace_in_tree() { # replace_in_tree <目錄> <舊字串> <新字串>
  local dir="$1" old new
  old="$(escape_sed "$2")"
  new="$(escape_sed "$3")"
  [ -d "$dir" ] || return 0
  grep -rIl --exclude-dir=node_modules --exclude-dir=.git -F -- "$2" "$dir" 2>/dev/null | while IFS= read -r file; do
    sedi "s|$old|$new|g" "$file"
  done
}

set_env() { # set_env <檔案> <KEY> <值>
  local file="$1" key="$2" value="$3"
  [ -f "$file" ] || return 0
  if grep -q "^$key=" "$file"; then
    sedi "s|^$key=.*|$key=$(escape_sed "$value")|" "$file"
  else
    printf '%s=%s\n' "$key" "$value" >>"$file"
  fi
}

name_in_list() { # name_in_list <名稱> <以空白分隔的清單>
  case " $2 " in *" $1 "*) return 0 ;; *) return 1 ;; esac
}

validate_service_name() { # validate_service_name <名稱>
  [[ "$1" =~ ^[a-z][a-z0-9-]*$ ]] || die "服務名稱只能是小寫英數與連字號，且以字母開頭：$1"
}

add_unique_service() { # add_unique_service <清單變數名> <名稱> <既有名稱清單>
  local var="$1" name="${2:-basic-service}" existing="$3"
  validate_service_name "$name"
  if name_in_list "$name" "$existing" || name_in_list "$name" "${!var}"; then
    die "服務名稱重複：$name"
  fi
  printf -v "$var" '%s %s' "${!var}" "$name"
}

collect_extra_interactive() { # collect_extra_interactive <清單變數名> <類別標籤> <既有名稱清單>
  local var="$1" label="$2" existing="$3" reply name
  [ "$INTERACTIVE" -eq 1 ] || return 0
  while true; do
    read -r -p "是否新增一個額外的 $label 服務？[y/N]: " reply
    case "$reply" in y|Y|yes|YES) ;; *) break ;; esac
    read -r -p "服務名稱（留空使用 basic-service）: " name
    add_unique_service "$var" "$name" "$existing"
  done
}

# ---------- 收集選項 ----------
ask NAME "專案名稱" "my-project"
[[ "$NAME" =~ ^[a-z][a-z0-9-]*$ ]] || die "專案名稱只能是小寫英數與連字號，且以字母開頭：$NAME"

choose MODE "前端組合：" none web app web+app web-only app-only
case "$MODE" in none|web|app|web+app|web-only|app-only) ;; *) die "無效的 mode：$MODE" ;; esac

if [ "$MODE" = "none" ]; then
  choose BACKEND "後端服務類型：" api grpc websocket
  case "$BACKEND" in api|grpc|websocket) ;; *) die "無效的 backend：$BACKEND" ;; esac
elif [ "$MODE" = "web-only" ] || [ "$MODE" = "app-only" ]; then
  [ -z "$BACKEND" ] || die "純前端 mode（$MODE）不含後端，不可指定 --backend"
else
  if [ -n "$BACKEND" ] && [ "$BACKEND" != "api" ]; then
    die "選擇前端時後端一律是 API 服務，不可指定 --backend $BACKEND"
  fi
  BACKEND="api"
fi

ALL_BACKEND_SERVICES="rpc web-api app-api api ws"
keep_services=""
case "$MODE:$BACKEND" in
  none:api) keep_services="api" ;;
  none:grpc) keep_services="rpc" ;;
  none:websocket) keep_services="ws" ;;
  web:*) keep_services="rpc web-api" ;;
  app:*) keep_services="rpc app-api" ;;
  web+app:*) keep_services="rpc web-api app-api" ;;
esac

# ---------- 額外服務（backend / web / app 都可以有多個服務） ----------
if [ -n "$EXTRA_BACKEND_SERVICES" ] && { [ "$MODE" = "web-only" ] || [ "$MODE" = "app-only" ]; }; then
  die "純前端 mode（$MODE）不含後端，無法用 --backend-service 新增後端服務"
fi
for svc_name in $EXTRA_BACKEND_SERVICES; do
  add_unique_service EXTRA_BACKEND "$svc_name" "$keep_services"
done
if [ "$MODE" != "web-only" ] && [ "$MODE" != "app-only" ]; then
  collect_extra_interactive EXTRA_BACKEND "backend" "$keep_services"
fi

if [ -n "$EXTRA_WEB_SERVICES" ] && [ "$MODE" != "web" ] && [ "$MODE" != "web+app" ] && [ "$MODE" != "web-only" ]; then
  die "未選擇含 web 的 mode，無法用 --web-service 新增 web 服務"
fi
for svc_name in $EXTRA_WEB_SERVICES; do
  add_unique_service EXTRA_WEB "$svc_name" ""
done
if [ "$MODE" = "web" ] || [ "$MODE" = "web+app" ] || [ "$MODE" = "web-only" ]; then
  collect_extra_interactive EXTRA_WEB "web" ""
fi

if [ -n "$EXTRA_APP_SERVICES" ] && [ "$MODE" != "app" ] && [ "$MODE" != "web+app" ] && [ "$MODE" != "app-only" ]; then
  die "未選擇含 app 的 mode，無法用 --app-service 新增 app 服務"
fi
for svc_name in $EXTRA_APP_SERVICES; do
  add_unique_service EXTRA_APP "$svc_name" ""
done
if [ "$MODE" = "app" ] || [ "$MODE" = "web+app" ] || [ "$MODE" = "app-only" ]; then
  collect_extra_interactive EXTRA_APP "app" ""
fi

ask MODULE "Go module 路徑" "github.com/example/$NAME"
ask OUT "輸出目錄" "$(dirname "$TEMPLATE_DIR")/$NAME"

NEEDS_DB=0
case "$MODE:$BACKEND" in
  none:grpc|web:*|app:*|web+app:*) NEEDS_DB=1 ;;
esac

SNAKE_NAME="${NAME//-/_}"
if [ "$NEEDS_DB" -eq 1 ]; then
  ask DB_HOST "PostgreSQL 主機" "127.0.0.1"
  ask DB_PORT "PostgreSQL 埠" "5432"
  ask DB_NAME "資料庫名稱" "$SNAKE_NAME"
  ask DB_USER "資料庫帳號" "postgres"
  ask DB_PASSWORD "資料庫密碼" "$(random_alnum 24)"
  ask REDIS_ADDR "Redis 位址" "127.0.0.1:6379"
  ask REDIS_PASSWORD "Redis 密碼" "$(random_alnum 24)"
fi
if [ "$MODE" = "app" ] || [ "$MODE" = "web+app" ] || [ "$MODE" = "app-only" ]; then
  ask BUNDLE_ID "App bundle identifier / package" "com.example.${NAME//-/}"
fi

[ ! -e "$OUT" ] || [ -z "$(ls -A "$OUT" 2>/dev/null)" ] || die "輸出目錄已存在且不是空的：$OUT"

echo "專案：$NAME　組合：$MODE　後端：${BACKEND:-（無）}"
[ -n "$EXTRA_BACKEND" ] && echo "額外 backend 服務：$EXTRA_BACKEND"
[ -n "$EXTRA_WEB" ] && echo "額外 web 服務：$EXTRA_WEB"
[ -n "$EXTRA_APP" ] && echo "額外 app 服務：$EXTRA_APP"
echo "輸出：$OUT"

# ---------- 複製範本（只複製受版控與未被忽略的檔案） ----------
mkdir -p "$OUT"
(
  cd "$TEMPLATE_DIR"
  git ls-files -z -co --exclude-standard | while IFS= read -r -d '' file; do
    if [ -e "$file" ]; then printf '%s\0' "$file"; fi
  done | tar --null -T - -cf - | tar -xf - -C "$OUT"
)

# ---------- 依組合移除不需要的內容 ----------
remove_paths() {
  local path
  for path in "$@"; do
    if [ -e "$OUT/$path" ]; then rm -rf "${OUT:?}/$path"; fi
  done
}

if [ "$MODE" = "web-only" ] || [ "$MODE" = "app-only" ]; then
  remove_paths backend deploy
fi

for svc in $ALL_BACKEND_SERVICES; do
  case " $keep_services " in
    *" $svc "*) ;;
    *) remove_paths "backend/$svc" "backend/Dockerfile-$svc" ;;
  esac
done

if [ "$NEEDS_DB" -eq 0 ]; then
  remove_paths backend/migrations deploy
fi
if [ "$NEEDS_DB" -eq 0 ] || [ "$MODE" = "none" ]; then
  remove_paths backend/cmd
fi

case "$MODE" in
  none) remove_paths web app shared e2e ;;
  web) remove_paths app e2e/app ;;
  app) remove_paths web e2e/web ;;
  web-only) remove_paths app e2e ;;
  app-only) remove_paths web e2e ;;
esac

remove_paths init.sh documents/init.md
if [ "$NEEDS_DB" -eq 0 ]; then
  remove_paths backend/atlas.hcl
fi
if [ ! -d "$OUT/backend/web-api" ]; then
  remove_paths backend/core.json
fi

# ---------- 套用名稱與識別碼 ----------
replace_in_tree "$OUT" "$TEMPLATE_MODULE" "$MODULE"
shared_package_used() { # shared_package_used <套件目錄名>
  # 只排除套件自己的目錄（避免自我比對），其餘 backend/internal 下的其他套件仍要掃描，
  # 否則偵測不到 internal 套件之間的相依（例如 fxapp 內部使用 internal/constants）。
  find "$OUT/backend" -path "$OUT/backend/internal/$1" -prune -o -name '*.go' -print0 \
    | xargs -0 grep -lF "$MODULE/internal/$1" 2>/dev/null | grep -q .
}
if [ -d "$OUT/backend/internal" ]; then
  for pkg_dir in "$OUT"/backend/internal/*/; do
    pkg="$(basename "$pkg_dir")"
    if ! shared_package_used "$pkg"; then remove_paths "backend/internal/$pkg"; fi
  done
  if [ -z "$(ls -A "$OUT/backend/internal" 2>/dev/null)" ]; then remove_paths backend/internal; fi
fi
if [ -d "$OUT/app" ] || [ -d "$OUT/e2e/app" ]; then
  replace_in_tree "$OUT" "$TEMPLATE_BUNDLE_ID" "$BUNDLE_ID"
  replace_in_tree "$OUT/app" "$TEMPLATE_APP_SLUG" "$NAME"
  replace_in_tree "$OUT/app" "$TEMPLATE_APP_SCHEME://" "${NAME//-/}://"
  replace_in_tree "$OUT/app" "\"scheme\": \"$TEMPLATE_APP_SCHEME\"" "\"scheme\": \"${NAME//-/}\""
fi

# ---------- 產生 .env ----------
# 只保留 <key>... 列出的變數（連同其上方的說明註解），其餘移除
filter_env_keys() { # filter_env_keys <檔案> <key>...
  local file="$1"; shift
  local keys=" $* "
  awk -v keys="$keys" '
    /^#/ { buf = buf $0 "\n"; next }
    /^$/ { buf = ""; next }
    {
      split($0, kv, "=")
      if (index(keys, " " kv[1] " ") > 0) { printf "%s%s\n", buf, $0 }
      buf = ""
    }
  ' "$file" >"$file.tmp" && mv "$file.tmp" "$file"
}

# 移除 <key>... 列出的變數（連同其上方的說明註解），其餘保留；與 filter_env_keys 相反
drop_env_keys() { # drop_env_keys <檔案> <key>...
  local file="$1"; shift
  local keys=" $* "
  awk -v keys="$keys" '
    /^#/ { buf = buf $0 "\n"; next }
    /^$/ { buf = ""; next }
    {
      split($0, kv, "=")
      if (index(keys, " " kv[1] " ") == 0) { printf "%s%s\n", buf, $0 }
      buf = ""
    }
  ' "$file" >"$file.tmp" && mv "$file.tmp" "$file"
}

if [ "$NEEDS_DB" -eq 0 ] && [ -f "$OUT/backend/.env.example" ]; then
  case "$BACKEND" in
    api) filter_env_keys "$OUT/backend/.env.example" API_PORT ;;
    websocket) filter_env_keys "$OUT/backend/.env.example" WS_PORT WS_ALLOWED_ORIGINS ;;
  esac
fi

make_env() { # make_env <目錄>
  local dir="$OUT/$1"
  if [ -f "$dir/.env.example" ]; then cp "$dir/.env.example" "$dir/.env"; fi
}

ADMIN_PASSWORD="$(random_alnum 20)"
MEMBER_DEMO_PASSWORD="$(random_alnum 20)"

if [ -d "$OUT/backend" ]; then
  make_env backend
  envfile="$OUT/backend/.env"
  # go-zero（simple-admin-tools）的 RestConf.Port 欄位固定以 env=API_PORT 讀取環境變數，
  # 與各服務 etc/core.yaml 自訂的 ${WEB_API_PORT}／${APP_API_PORT} 無關但會覆蓋其值；
  # 沒有保留 api 服務時 API_PORT 對其他服務毫無意義，必須移除，否則 web-api／app-api 的埠會被覆蓋成 API_PORT。
  if [ ! -d "$OUT/backend/api" ]; then
    drop_env_keys "$envfile" API_PORT
  fi
  if [ "$NEEDS_DB" -eq 1 ]; then
    set_env "$envfile" JWT_ACCESS_SECRET "$(random_hex 32)"
    set_env "$envfile" RPC_AUTH_TOKEN "$(random_hex 32)"
    set_env "$envfile" LOGIN_VERIFY "disable"
    set_env "$envfile" DB_HOST "$DB_HOST"
    set_env "$envfile" DB_PORT "$DB_PORT"
    set_env "$envfile" DB_NAME "$DB_NAME"
    set_env "$envfile" DB_USER "$DB_USER"
    set_env "$envfile" DB_PASSWORD "$DB_PASSWORD"
    set_env "$envfile" REDIS_ADDR "$REDIS_ADDR"
    set_env "$envfile" REDIS_PORT "${REDIS_ADDR##*:}"
    set_env "$envfile" REDIS_PASSWORD "$REDIS_PASSWORD"
    set_env "$envfile" ADMIN_PASSWORD "$ADMIN_PASSWORD"
    set_env "$envfile" MEMBER_DEMO_PASSWORD "$MEMBER_DEMO_PASSWORD"
    set_env "$envfile" COMPOSE_PROJECT_NAME "$NAME"
  fi
fi

if [ -d "$OUT/web" ]; then
  make_env web
  set_env "$OUT/web/.env" VITE_API_URL "http://localhost:9100"
fi
if [ -d "$OUT/app" ]; then
  make_env app
  set_env "$OUT/app/.env" EXPO_PUBLIC_API_URL "http://localhost:9110"
fi
if [ -d "$OUT/e2e/web" ]; then
  make_env e2e/web
  set_env "$OUT/e2e/web/.env" BASE_URL "http://localhost:5173"
  set_env "$OUT/e2e/web/.env" TEST_USERNAME "admin"
  set_env "$OUT/e2e/web/.env" TEST_PASSWORD "$ADMIN_PASSWORD"
fi
if [ -d "$OUT/e2e/app" ]; then
  make_env e2e/app
  set_env "$OUT/e2e/app/.env" APP_ID "$BUNDLE_ID"
  set_env "$OUT/e2e/app/.env" TEST_USERNAME "demo"
  set_env "$OUT/e2e/app/.env" TEST_PASSWORD "$MEMBER_DEMO_PASSWORD"
fi

# ---------- 額外服務：建立骨架 ----------
# backend 的額外服務直接複製 backend/api（無前端時的基礎 REST 骨架，只有 /healthz、/version），
# 改掉自身的 import path、服務名稱與埠號；web、app 的額外服務是全新的最小可執行專案。
make_backend_extra_service() { # make_backend_extra_service <名稱> <埠>
  local name="$1" port="$2"
  local dir="$OUT/backend/$name" env_key
  env_key="$(printf '%s' "$name" | tr 'a-z-' 'A-Z_')_PORT"
  cp -r "$TEMPLATE_DIR/backend/api" "$dir"
  replace_in_tree "$dir" "$TEMPLATE_MODULE" "$MODULE"
  replace_in_tree "$dir" "$MODULE/api" "$MODULE/$name"
  sedi "s/^Name: api\$/Name: $name/" "$dir/etc/core.yaml"
  sedi "s/ServiceName: apiLogger/ServiceName: ${name//-/_}Logger/" "$dir/etc/core.yaml"
  sedi "s#Path: /tmp/logs/core/api#Path: /tmp/logs/core/$name#" "$dir/etc/core.yaml"
  sedi "s/\${API_PORT}/\${$env_key}/" "$dir/etc/core.yaml"
  set_env "$OUT/backend/.env" "$env_key" "$port"
}

make_web_basic_service() { # make_web_basic_service <名稱>
  local name="$1"
  local dir="$OUT/web/$name"
  mkdir -p "$dir/src"
  cat >"$dir/package.json" <<EOF
{
  "name": "$name",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "19.3.1",
    "react-dom": "19.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "5.0.0",
    "typescript": "5.9.3",
    "vite": "7.1.12"
  }
}
EOF
  cat >"$dir/index.html" <<EOF
<!doctype html>
<html lang="zh-Hant">
  <head>
    <meta charset="UTF-8" />
    <title>$name</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
EOF
  cat >"$dir/vite.config.ts" <<'EOF'
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});
EOF
  cat >"$dir/tsconfig.json" <<'EOF'
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
EOF
  cat >"$dir/src/main.tsx" <<'EOF'
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
EOF
  cat >"$dir/src/App.tsx" <<EOF
export default function App() {
  return <h1>$name</h1>;
}
EOF
}

make_app_basic_service() { # make_app_basic_service <名稱> <bundle id>
  local name="$1" bundle="$2"
  local dir="$OUT/app/$name"
  mkdir -p "$dir"
  cat >"$dir/package.json" <<EOF
{
  "name": "$name",
  "version": "1.0.0",
  "main": "index.tsx",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios"
  },
  "dependencies": {
    "expo": "^57.0.1",
    "react": "19.2.3",
    "react-dom": "19.2.3",
    "react-native": "0.86.3"
  },
  "devDependencies": {
    "typescript": "5.9.3"
  }
}
EOF
  cat >"$dir/app.json" <<EOF
{
  "expo": {
    "name": "$name",
    "slug": "$name",
    "scheme": "${name//-/}",
    "ios": { "bundleIdentifier": "$bundle" },
    "android": { "package": "$bundle" }
  }
}
EOF
  cat >"$dir/index.tsx" <<'EOF'
import { registerRootComponent } from "expo";
import App from "./App";

registerRootComponent(App);
EOF
  cat >"$dir/App.tsx" <<EOF
import { Text, View } from "react-native";

export default function App() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <Text>$name</Text>
    </View>
  );
}
EOF
  cat >"$dir/tsconfig.json" <<'EOF'
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true
  }
}
EOF
}

if [ -n "$EXTRA_BACKEND" ] && [ -d "$OUT/backend" ]; then
  extra_backend_port=9200
  for svc_name in $EXTRA_BACKEND; do
    make_backend_extra_service "$svc_name" "$extra_backend_port"
    extra_backend_port=$((extra_backend_port + 1))
  done
fi
for svc_name in $EXTRA_WEB; do
  make_web_basic_service "$svc_name"
done
for svc_name in $EXTRA_APP; do
  make_app_basic_service "$svc_name" "${BUNDLE_ID}.${svc_name//-/}"
done

# ---------- 專案 README ----------
write_readme() {
  {
    echo "# $NAME"
    echo
    if [ "$MODE" = "none" ]; then
      echo "組合：\`none\`（後端：\`$BACKEND\`）"
    else
      echo "組合：\`$MODE\`"
    fi
    echo
    echo "由 simple-admin-passontw 範本初始化。架構與開發說明見 [documents/architecture.md](documents/architecture.md)。"
    echo
    echo "## 開始開發"
    echo
    echo "\`make help\` 列出所有指令。"
    echo
    local step=1
    if [ "$NEEDS_DB" -eq 1 ]; then
      echo "$step. \`make infra-up\`：以 docker compose 啟動 PostgreSQL 與 Redis（已有可用的服務時略過，並確認 \`backend/.env\` 的連線資訊）。"; step=$((step + 1))
      echo "$step. \`make migrate\`：套用資料庫 migration（需要 [Atlas](https://atlasgo.io/getting-started)）。"; step=$((step + 1))
      if [ "$MODE" != "none" ]; then
        echo "$step. \`make seed\`：寫入初始資料。"; step=$((step + 1))
      fi
    fi
    if [ -d "$OUT/backend" ]; then echo "$step. \`make dev\`：啟動後端服務。"; step=$((step + 1)); fi
    if [ -d "$OUT/web" ]; then echo "$step. \`make dev-web\`：啟動網頁前端（http://localhost:5173）。"; step=$((step + 1)); fi
    if [ -d "$OUT/app" ]; then echo "$step. \`make dev-app\`：啟動 App（Expo）。"; step=$((step + 1)); fi
    echo
    env_files=""
    [ -d "$OUT/backend" ] && env_files="$env_files\`backend/.env\`、"
    [ -d "$OUT/web" ] && env_files="$env_files\`web/.env\`、"
    [ -d "$OUT/app" ] && env_files="$env_files\`app/.env\`、"
    [ -d "$OUT/e2e" ] && env_files="$env_files\`e2e/*/.env\`、"
    echo "各元件的環境設定在 ${env_files%、}（皆不進版控）。"
    if [ -n "$EXTRA_BACKEND$EXTRA_WEB$EXTRA_APP" ]; then
      echo
      echo "## 額外服務"
      echo
      echo "以下服務是 basic-service 骨架，未串接 \`Makefile\`／Docker／docker compose，需自行手動啟動："
      local svc_name
      for svc_name in $EXTRA_BACKEND; do
        echo "- \`backend/$svc_name\`：\`cd backend/$svc_name && go run .\`"
      done
      for svc_name in $EXTRA_WEB; do
        echo "- \`web/$svc_name\`：\`cd web/$svc_name && yarn install && yarn dev\`"
      done
      for svc_name in $EXTRA_APP; do
        echo "- \`app/$svc_name\`：\`cd app/$svc_name && yarn install && yarn start\`"
      done
    fi
  } >"$OUT/README.md"
}
write_readme

# ---------- Makefile：無後端時移除用不到的指令 ----------
if [ ! -d "$OUT/backend" ]; then
  remove_make_target() { # remove_make_target <Makefile 路徑> <target>
    local file="$1" target="$2"
    awk -v t="$target" '
      $0 == ".PHONY: " t { skip = 1; next }
      skip && /^\.PHONY:/ { skip = 0 }
      !skip { print }
    ' "$file" >"$file.tmp" && mv "$file.tmp" "$file"
  }
  mk="$OUT/Makefile"
  for target in infra-up infra-down migrate seed setup dev stop status e2e-web e2e-app; do
    remove_make_target "$mk" "$target"
  done
  sedi '/^LOAD_ENV :=/d; /^DB_URL =/d; /^comma :=/d; /^space :=/d; /^SURFACES :=/d' "$mk"
  sedi '\#cd backend && go build \./\.\.\.#d; \#cd backend && go test \./\.\.\.#d' "$mk"
  sedi 's/^build: ## 建置後端與前端$/build: ## 建置前端/; s/^test: ## 執行後端與前端單元測試$/test: ## 執行前端單元測試/' "$mk"
  awk 'BEGIN{blank=0} /^$/{blank++; if (blank>1) next} !/^$/{blank=0} {print}' "$mk" >"$mk.tmp" && mv "$mk.tmp" "$mk"
fi

# ---------- 整理相依 ----------
if [ "$INSTALL" -eq 1 ]; then
  if [ -d "$OUT/backend" ] && command -v go >/dev/null 2>&1; then
    (cd "$OUT/backend" && go mod tidy)
  fi
  if [ -d "$OUT/web" ]; then (cd "$OUT/web" && yarn install --frozen-lockfile); fi
  if [ -d "$OUT/app" ]; then (cd "$OUT/app" && yarn install --frozen-lockfile); fi
  if [ -d "$OUT/e2e/web" ]; then (cd "$OUT/e2e/web" && npm install); fi
  for svc_name in $EXTRA_WEB; do (cd "$OUT/web/$svc_name" && yarn install); done
  for svc_name in $EXTRA_APP; do (cd "$OUT/app/$svc_name" && yarn install); done
fi

# ---------- git ----------
if [ "$GIT_INIT" -eq 1 ]; then
  (
    cd "$OUT"
    git init -q -b main
    git add -A
    git commit -q -m "chore: 初始化專案（$MODE）"
  )
fi

echo
echo "完成：$OUT"
echo "下一步：cd $OUT && make help"
