# Shared settings for start.sh / stop.sh / run-local.sh. Override with env vars.
QA="${QA_HOME:-/c/Users/khang/AppData/Local/Temp/claude/s/183414328916/scratchpad/qa-local}"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
ORBIT_PORT=5280; AI_PORT=8788; PROXY_PORT=5291   # Pi: 5280, 8787, 5281
BASE_URL="http://127.0.0.1:$PROXY_PORT"
export GOROOT="$QA/go" GOPATH="$QA/gopath" GOCACHE="$QA/gocache" CGO_ENABLED=0
mkdir -p "$QA"/{bin,data,logs,run,overlay}
