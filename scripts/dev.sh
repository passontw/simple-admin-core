#!/usr/bin/env bash
# 本機開發用：建置並在背景啟動後端服務，pid 與 log 記錄在 .run/
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RUN_DIR="$ROOT/.run"
BACKEND_SERVICES=(rpc web-api app-api api ws)

port_of() {
  case "$1" in
    rpc) echo "${RPC_PORT:-9101}" ;;
    web-api) echo "${WEB_API_PORT:-9100}" ;;
    app-api) echo "${APP_API_PORT:-9110}" ;;
    api) echo "${API_PORT:-9100}" ;;
    ws) echo "${WS_PORT:-9120}" ;;
  esac
}

load_env() {
  [ -f "$ROOT/backend/.env" ] || { echo "找不到 backend/.env，請先複製 backend/.env.example 並填入實際值" >&2; exit 1; }
  set -a
  # shellcheck disable=SC1091
  . "$ROOT/backend/.env"
  set +a
}

# 預設啟動 backend/ 下存在的所有服務；可用 DEV_SERVICES="rpc web-api" 指定子集合
installed_services() {
  for svc in "${BACKEND_SERVICES[@]}"; do
    if [ -n "${DEV_SERVICES:-}" ] && ! echo " $DEV_SERVICES " | grep -q " $svc "; then continue; fi
    # 有 rpc 時是網頁／App 組合，基礎 api（與 web-api 同埠）與 ws 不在預設啟動範圍
    if [ -z "${DEV_SERVICES:-}" ] && [ -d "$ROOT/backend/rpc" ] && { [ "$svc" = api ] || [ "$svc" = ws ]; }; then continue; fi
    if [ -d "$ROOT/backend/$svc" ]; then echo "$svc"; fi
  done
}

wait_port() {
  local port="$1" tries=60
  while [ "$tries" -gt 0 ]; do
    if (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null; then return 0; fi
    sleep 1
    tries=$((tries - 1))
  done
  return 1
}

start_service() {
  local svc="$1" port
  port="$(port_of "$svc")"
  if [ -f "$RUN_DIR/$svc.pid" ] && kill -0 "$(cat "$RUN_DIR/$svc.pid")" 2>/dev/null; then
    echo "$svc 已在執行（pid $(cat "$RUN_DIR/$svc.pid")）"
    return 0
  fi
  mkdir -p "$RUN_DIR/bin" "$RUN_DIR/log"
  echo "建置 $svc"
  (cd "$ROOT/backend" && go build -o "$RUN_DIR/bin/$svc" "./$svc")
  # exec 讓背景子 shell 直接變成服務本身，pid 檔記錄的才是服務的 pid
  (cd "$ROOT/backend/$svc" && exec "$RUN_DIR/bin/$svc" -f etc/core.yaml) >"$RUN_DIR/log/$svc.log" 2>&1 &
  echo $! >"$RUN_DIR/$svc.pid"
  if wait_port "$port" && sleep 1 && kill -0 "$(cat "$RUN_DIR/$svc.pid")" 2>/dev/null; then
    echo "$svc 已啟動（埠 $port，pid $(cat "$RUN_DIR/$svc.pid")）"
  else
    echo "$svc 啟動逾時，log：$RUN_DIR/log/$svc.log" >&2
    exit 1
  fi
}

stop_service() {
  local svc="$1" pidfile="$RUN_DIR/$1.pid" pid
  [ -f "$pidfile" ] || return 0
  pid="$(cat "$pidfile")"
  if kill -0 "$pid" 2>/dev/null; then
    kill "$pid"
    echo "$svc 已停止（pid $pid）"
  fi
  rm -f "$pidfile"
}

cmd_start() {
  load_env
  local svcs svc
  svcs="$(installed_services)"
  # rpc 先啟動，其餘服務依賴它
  for svc in "${BACKEND_SERVICES[@]}"; do
    if echo "$svcs" | grep -qx "$svc"; then start_service "$svc"; fi
  done
}

cmd_stop() {
  local svc
  for svc in "${BACKEND_SERVICES[@]}"; do stop_service "$svc"; done
}

cmd_status() {
  load_env
  local svc pidfile
  for svc in $(installed_services); do
    pidfile="$RUN_DIR/$svc.pid"
    if [ -f "$pidfile" ] && kill -0 "$(cat "$pidfile")" 2>/dev/null; then
      echo "$svc 執行中（埠 $(port_of "$svc")，pid $(cat "$pidfile")）"
    else
      echo "$svc 未執行"
    fi
  done
}

case "${1:-}" in
  start) cmd_start ;;
  stop) cmd_stop ;;
  status) cmd_status ;;
  *) echo "用法：scripts/dev.sh start|stop|status" >&2; exit 2 ;;
esac
