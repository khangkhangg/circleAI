#!/bin/bash
# Same Playwright specs as e2e/playwright/run.sh, but against the local stack and the local credentials (never the Pi's).
# Usage: bash run-local.sh [role] <playwright args>   e.g.  bash run-local.sh 1-signin   or   ONLY=<case> bash run-local.sh zz-sweep-routes
. "$(dirname "$0")/env.sh"
curl -fsS -m 5 -o /dev/null "$BASE_URL/ai/health" || { echo "stack is down, run: bash e2e/local/start.sh"; exit 1; }
CRED="$(cygpath -m "$QA")/credentials.txt"
role=""; if [ "${1:-}" = role ]; then role="$2"; shift 2; fi
export CIRCLEAI_EMAIL="$(python -I -c "import json,sys;d=json.load(open(sys.argv[1]));print(d['accounts'].get(sys.argv[2] or 'owner',d)['email'])" "$CRED" "$role")"
export CIRCLEAI_PASSWORD="$(python -I -c "import json,sys;d=json.load(open(sys.argv[1]));print(d['accounts'].get(sys.argv[2] or 'owner',d)['password'])" "$CRED" "$role")"
export CIRCLEAI_ACCOUNTS="$(python -I -c "import json,sys;print(json.dumps(json.load(open(sys.argv[1]))['accounts']))" "$CRED")"
export PW_BASE="$BASE_URL" NODE_PATH="$REPO/base/node_modules"
cd "$REPO" && exec node base/node_modules/playwright/cli.js test -c e2e/playwright "$@"
