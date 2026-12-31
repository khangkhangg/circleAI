#!/bin/bash
# Fresh data: owner + 4 other roles, workspace "Harbor & Finch", Meridian project (e2e/seed.py), 34 PW sim projects (e2e/sim/*.json).
. "$(dirname "$0")/env.sh"
export CIRCLEAI_ACCOUNT="$(cygpath -m "$QA")/credentials.txt" CIRCLEAI_URL="$BASE_URL" PYTHONIOENCODING=utf-8
{
  python -c "
import wave
w=wave.open(r'$(cygpath -m "$QA")/sim.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(16000); w.writeframes(b'\0\0'*32000); w.close()"
  python "$REPO/e2e/local/bootstrap.py" "$(cygpath -m "$QA")" "$BASE_URL" &&
  python "$REPO/e2e/seed.py" &&
  python "$REPO/e2e/local/seed_sims.py" "$(cygpath -m "$QA")/sim.wav" &&
  touch "$QA/data/seeded"
} >>"$QA/logs/seed.log" 2>&1
st=$?
icacls "$(cygpath -w "$QA/credentials.txt")" /inheritance:r /grant:r "$USERNAME:F" >/dev/null 2>&1
exit $st
