#!/bin/sh
# Reads the test account from the Pi into the environment, then runs the journeys.
cd "$(dirname "$0")/../.." || exit 1
login=$(ssh -i ~/.ssh/usm_staging_ed25519 -o BatchMode=yes -o ConnectTimeout=90 -o HostKeyAlias=100.93.230.9 khang@192.168.1.170 \
  'python3 -c "import json,os;d=json.load(open(os.path.expanduser(\"~/circleai-data/test-account.json\")));print(d[\"email\"]);print(d[\"password\"])"') || exit 1
export CIRCLEAI_EMAIL="$(printf %s "$login" | sed -n 1p | tr -d '\r')"
export CIRCLEAI_PASSWORD="$(printf %s "$login" | sed -n 2p | tr -d '\r')"
export NODE_PATH="$PWD/base/node_modules"
exec node base/node_modules/playwright/cli.js test -c e2e/playwright "$@"
