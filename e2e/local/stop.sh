#!/bin/bash
# Stops only what start.sh started: the pid files, then whatever still listens on this stack's own ports (5280, 8788, 5291). Data stays.
. "$(dirname "$0")/env.sh"
for n in proxy service orbit; do [ -f "$QA/run/$n.pid" ] && { kill -9 "$(cat "$QA/run/$n.pid")" 2>/dev/null; rm -f "$QA/run/$n.pid"; }; done
for port in $PROXY_PORT $AI_PORT $ORBIT_PORT; do
  for pid in $(netstat -ano | tr -d '\r' | awk -v p="127.0.0.1:$port" '$2==p && $4=="LISTENING" {print $5}' | sort -u); do
    echo "[stop] port $port pid $pid"; taskkill //F //PID "$pid" >/dev/null 2>&1
  done
done
sleep 1; echo "[stop] done"
