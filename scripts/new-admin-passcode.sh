#!/usr/bin/env bash
# Generates a strong ADMIN_PASSCODE, writes it to .env.local, and shows it once.
set -euo pipefail
cd "$(dirname "$0")/.."

PASS=$(LC_ALL=C tr -dc 'a-z0-9' </dev/urandom | head -c 28)

PASS="$PASS" python3 - <<'PY'
import os
val, path = os.environ["PASS"], ".env.local"
lines = open(path).read().splitlines()
out, seen = [], False
for line in lines:
    if line.startswith("ADMIN_PASSCODE="):
        out.append(f"ADMIN_PASSCODE={val}"); seen = True
    else:
        out.append(line)
if not seen:
    out.append(f"ADMIN_PASSCODE={val}")
open(path, "w").write("\n".join(out) + "\n")
PY

echo
echo "  New admin passcode:  $PASS"
echo
echo "  Saved to .env.local. Copy it into your password manager now —"
echo "  and add the SAME value to Vercel when you deploy."
echo
echo "  Restart the dev server for it to take effect:"
echo "    npm run dev -- --port 3100"
