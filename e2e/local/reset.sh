#!/bin/bash
# Stops the stack and deletes the local databases and credentials; the next start.sh seeds fresh data.
. "$(dirname "$0")/env.sh"; bash "$(dirname "$0")/stop.sh"
rm -rf "$QA/data/"*.sqlite* "$QA/data/"*.lock "$QA/data/seeded" "$QA/data/attachments" "$QA/data/backups" "$QA/credentials.txt" "$QA/logs/seed.log"
echo "[reset] done"
