#!/bin/sh
# Chooses the process: first argument, else $SERVICE, else api.
set -e
service="${1:-${SERVICE:-api}}"
case "$service" in
  api)    cd /app/apps/api    && exec ./node_modules/.bin/tsx src/server.ts ;;
  worker) cd /app/apps/worker && exec ./node_modules/.bin/tsx src/main.ts ;;
  *) echo "unknown service '$service' (expected api or worker)" >&2; exit 64 ;;
esac
