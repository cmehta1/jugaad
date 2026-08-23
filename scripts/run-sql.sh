#!/usr/bin/env bash
# Applies schema.sql and seed.sql directly to Postgres.
# Prompts for the database password so it never lands in shell history.
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; . ./.env.local; set +a

echo "Database password — Supabase dashboard: Project Settings -> Database"
echo "(the one you set when creating the project; input is hidden)"
read -rsp "password: " PGPASSWORD; echo; echo
export PGPASSWORD

for f in "$@"; do
  node scripts/run-sql.mjs "$f" || exit 1
done
