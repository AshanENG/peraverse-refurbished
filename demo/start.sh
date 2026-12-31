#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
export TZ=UTC
node demo/run.cjs graph-init
pids=()
cleanup() {
  for pid in "${pids[@]}"; do kill "$pid" 2>/dev/null || true; done
}
trap cleanup EXIT
trap 'exit 130' INT TERM
(cd backend/unified-backend && exec node src/index.js) &
pids+=($!)
for i in {1..50}; do
  if curl -fsS http://127.0.0.1:5000/api/buildings >/dev/null 2>&1; then break; fi
  sleep .2
done
curl -fsS http://127.0.0.1:5000/api/buildings >/dev/null
(cd backend/events && exec node index.js) &
pids+=($!)
node_modules/.bin/vite preview --host 127.0.0.1 --port 5173 --strictPort &
pids+=($!)
wait -n
