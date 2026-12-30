#!/usr/bin/env sh
set -eu

PROJECT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PORT=${PORT:-4173}
URL="http://127.0.0.1:${PORT}/"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 18+ is required." >&2
  exit 1
fi

check_health() {
  node -e "fetch('${URL}api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" >/dev/null 2>&1
}

cd "$PROJECT_DIR"

if ! check_health; then
  mkdir -p logs
  node server.js > logs/server.stdout.log 2>&1 &
  echo "$!" > logs/server.pid

  started=0
  count=0
  while [ "$count" -lt 40 ]; do
    sleep 0.25
    count=$((count + 1))
    if check_health; then
      started=1
      break
    fi
  done

  if [ "$started" -ne 1 ]; then
    echo "The practice platform did not start. See logs/server.stdout.log." >&2
    exit 1
  fi
fi

if command -v open >/dev/null 2>&1; then
  open "$URL"
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$URL"
else
  echo "Open ${URL} in your browser."
fi

