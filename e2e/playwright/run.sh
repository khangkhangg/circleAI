#!/bin/sh
# Reads the test account from the Pi into the environment, then runs the journeys.
# "sh run.sh role admin -g x" signs in as that role instead (accounts in ~/circleai-data/test-accounts.json).
# CIRCLEAI_ACCOUNTS holds every role for roles.spec.js. Passwords stay in the environment, never printed.
cd "$(dirname "$0")/../.." || exit 1
pi() { ssh -i ~/.ssh/usm_staging_ed25519 -o BatchMode=yes -o ConnectTimeout=90 -o HostKeyAlias=100.93.230.9 khang@100.93.230.9 "$@"; }
role=''
if [ "$1" = role ]; then role="$2"; shift 2; fi
if [ -n "$role" ]; then
  login=$(pi "python3 -c 'import json,os,sys;d=json.load(open(os.path.expanduser(\"~/circleai-data/test-accounts.json\")))[sys.argv[1]];print(d[\"email\"]);print(d[\"password\"])' $role") || exit 1
else
  login=$(pi 'python3 -c "import json,os;d=json.load(open(os.path.expanduser(\"~/circleai-data/test-account.json\")));print(d[\"email\"]);print(d[\"password\"])"') || exit 1
fi
export CIRCLEAI_EMAIL="$(printf %s "$login" | sed -n 1p | tr -d '\r')"
export CIRCLEAI_PASSWORD="$(printf %s "$login" | sed -n 2p | tr -d '\r')"
CIRCLEAI_ACCOUNTS="$(pi 'python3 -c "import json,os;h=os.path.expanduser;a=json.load(open(h(\"~/circleai-data/test-accounts.json\")));a[\"owner\"]=json.load(open(h(\"~/circleai-data/test-account.json\")));print(json.dumps(a))" 2>/dev/null' | tr -d '\r')"
export CIRCLEAI_ACCOUNTS
export NODE_PATH="$PWD/base/node_modules"
exec node base/node_modules/playwright/cli.js test -c e2e/playwright "$@"
