#!/bin/bash
# Brings up the local copy of the Pi stack: Orbit 5280, python service 8788, proxy 5291. Safe to run again.
# Steps skipped when already done: build (stale only with REBUILD=1), seed (when data/seeded exists).
set -u
. "$(dirname "$0")/env.sh"
log() { echo "[start] $*"; }
alive() { [ -f "$QA/run/$1.pid" ] && kill -0 "$(cat "$QA/run/$1.pid")" 2>/dev/null; }
wait_http() { for _ in $(seq 1 60); do curl -fsS -o /dev/null -m 3 "$1" && return 0; sleep 1; done; log "FAILED: $1 not answering, see $QA/logs"; return 1; }
for p in $ORBIT_PORT $AI_PORT $PROXY_PORT; do
  alive_any=0; for n in orbit service proxy; do alive $n && alive_any=1; done
  if [ $alive_any = 0 ] && curl -s -m 2 -o /dev/null "http://127.0.0.1:$p/" 2>/dev/null; then log "port $p is in use by something else, stop it or change env.sh"; exit 1; fi
done

# 1. web bundle + Orbit binary (windows/amd64, CGO off, webdist, flock patched through go -overlay)
if [ ! -f "$QA/bin/orbit.exe" ] || [ "${REBUILD:-0}" = 1 ]; then
  if [ ! -x "$QA/go/bin/go.exe" ]; then
    want=$(sed -n 's/^go \([0-9.]*\)$/\1/p' "$REPO/base/go.mod" | head -1)
    ver=$(curl -s "https://go.dev/dl/?mode=json" | python -c "import json,sys;print([r['version'] for r in json.load(sys.stdin) if r['version'].startswith('go$want')][0])")
    log "downloading $ver"; mkdir -p "$QA/dl"
    curl -sSL -o "$QA/dl/go.zip" "https://go.dev/dl/$ver.windows-amd64.zip" && unzip -q -o "$QA/dl/go.zip" -d "$QA"
  fi
  log "building web (bun run build, about 2.5 min)"
  (cd "$REPO/base/apps/web" && bun run build >"$QA/logs/web-build.log" 2>&1) || { log "web build failed, see logs/web-build.log"; exit 1; }
  log "building orbit.exe"
  python "$REPO/e2e/local/winpatch.py" "$REPO/base" "$QA/overlay" || exit 1
  (cd "$REPO/base" && "$GOROOT/bin/go.exe" build -overlay "$QA/overlay/overlay.json" -trimpath -tags webdist \
     -ldflags "-s -w -X main.version=$(bash scripts/version.sh | tail -1)" -o "$QA/bin/orbit.exe" ./server/cmd/orbit >"$QA/logs/go-build.log" 2>&1) || { log "go build failed, see logs/go-build.log"; exit 1; }
fi

# 2. Orbit (same flags and env names as the Pi, rate limit left at its default of 600 a minute)
[ -f "$QA/data/app.key" ] || python -c "import base64,os;print(base64.b64encode(os.urandom(32)).decode())" >"$QA/data/app.key"
if ! alive orbit; then
  log "starting orbit"
  (cd "$QA/data" && ORBIT_ENV=development ORBIT_APP_KEY="$(cat app.key)" nohup "$QA/bin/orbit.exe" --database orbit.sqlite \
     --attachments attachments --backups backups serve --listen 127.0.0.1:$ORBIT_PORT --origin "$BASE_URL" >>"$QA/logs/orbit.log" 2>&1 </dev/null & echo $! >"$QA/run/orbit.pid")
fi
wait_http "http://127.0.0.1:$ORBIT_PORT/" || exit 1

# 3. python AI service (stdlib only; tzdata from pip is needed on Windows)
python -c "import tzdata" 2>/dev/null || pip install -q tzdata
if ! alive service; then
  log "starting python service"
  (cd "$REPO/service" && CIRCLEAI_DB="$(cygpath -m "$QA/data")/circleai.sqlite" CIRCLEAI_ORBIT_URL="http://127.0.0.1:$ORBIT_PORT" \
     CIRCLEAI_ORBIT_DB="$(cygpath -m "$QA/data")/orbit.sqlite" CIRCLEAI_PORT=$AI_PORT CIRCLEAI_PUBLIC_URL="$BASE_URL" \
     CIRCLEAI_TZ=Asia/Ho_Chi_Minh CIRCLEAI_MODEL_URLS=http://127.0.0.1:11434/v1 ORBIT_ENV=development ORBIT_APP_KEY="$(cat "$QA/data/app.key")" \
     PYTHONIOENCODING=utf-8 nohup python -m circleai.api >>"$QA/logs/service.log" 2>&1 </dev/null & echo $! >"$QA/run/service.pid")
fi
wait_http "http://127.0.0.1:$AI_PORT/ai/health" || exit 1

# 4. proxy (the Pi's nginx rules)
if ! alive proxy; then
  log "starting proxy"
  (nohup python "$REPO/e2e/local/proxy.py" $PROXY_PORT $ORBIT_PORT $AI_PORT >>"$QA/logs/proxy.log" 2>&1 </dev/null & echo $! >"$QA/run/proxy.pid")
fi
wait_http "$BASE_URL/ai/health" || exit 1

# 5. fresh data (owner, team, projects), once
if [ ! -f "$QA/data/seeded" ]; then log "seeding (about 10 min)"; bash "$REPO/e2e/local/seed.sh" || { log "seed failed, see logs/seed.log"; exit 1; }; fi
log "UP: $BASE_URL   (ai: $(curl -s $BASE_URL/ai/health | head -c 120))"
