#!/usr/bin/env bash
# Writes Supabase keys into .env.local without putting them in shell history.
# Usage: bash scripts/set-keys.sh
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f .env.local ] || cp .env.local.example .env.local

# Replace one KEY=value line in place, whatever the current value is.
set_var() {
  local key="$1" val="$2"
  [ -z "$val" ] && { echo "  skipped $key (blank)"; return; }
  # Use a python pass so the value is never interpreted by the shell or sed.
  KEY="$key" VAL="$val" python3 - <<'PY'
import os, re
key, val = os.environ["KEY"], os.environ["VAL"]
path = ".env.local"
lines = open(path).read().splitlines()
out, seen = [], False
for line in lines:
    if line.startswith(key + "="):
        out.append(f"{key}={val}"); seen = True
    else:
        out.append(line)
if not seen:
    out.append(f"{key}={val}")
open(path, "w").write("\n".join(out) + "\n")
PY
  echo "  set $key"
}

echo "Paste each value, press Enter. Input is hidden. Blank = leave unchanged."
echo

read -rsp "anon / publishable key : " ANON;  echo
read -rsp "service_role secret key: " SVC;   echo
read -rp  "admin passcode         : " PASS

set_var NEXT_PUBLIC_SUPABASE_ANON_KEY "$ANON"
set_var SUPABASE_SERVICE_ROLE_KEY     "$SVC"
set_var ADMIN_PASSCODE                "$PASS"

echo
echo "Done. Current .env.local (values hidden):"
awk -F= '{printf "  %s = %s\n", $1, (length($2)>12 ? substr($2,1,8) "…(" length($2) " chars)" : $2)}' .env.local
echo
echo "Now restart the dev server:  npm run dev -- --port 3100"
