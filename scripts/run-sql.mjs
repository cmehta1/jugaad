/**
 * Applies a .sql file straight to Postgres, bypassing the Supabase dashboard.
 * Useful when the browser cannot reach api.supabase.com (ad blocker, VPN) but
 * the machine itself can reach the database.
 *
 *   PGPASSWORD=... node scripts/run-sql.mjs supabase/schema.sql
 *
 * Prefer scripts/run-sql.sh, which prompts for the password without putting it
 * in your shell history.
 */
import { readFileSync } from "node:fs";
import pg from "pg";

const file = process.argv[2];
if (!file) { console.error("usage: node scripts/run-sql.mjs <file.sql>"); process.exit(1); }

const password = process.env.PGPASSWORD;
if (!password) { console.error("PGPASSWORD is not set"); process.exit(1); }

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/^https:\/\//, "").replace(/\.supabase\.co\/?$/, "");
if (!url) { console.error("NEXT_PUBLIC_SUPABASE_URL missing — run from the repo root"); process.exit(1); }

const client = new pg.Client({
  host: `db.${url}.supabase.co`,
  port: 5432,
  user: "postgres",
  database: "postgres",
  password,
  // Supabase terminates TLS with its own CA; the connection is encrypted.
  ssl: { rejectUnauthorized: false },
  statement_timeout: 120_000,
});

const sql = readFileSync(file, "utf8");
console.log(`connecting to db.${url}.supabase.co …`);
await client.connect();
console.log(`running ${file} (${sql.length.toLocaleString()} bytes) …`);
try {
  await client.query(sql);
  console.log("✓ success");
} catch (err) {
  console.error(`✗ ${err.message}`);
  if (err.position) {
    const upto = sql.slice(0, Number(err.position));
    console.error(`  at line ${upto.split("\n").length}`);
  }
  process.exitCode = 1;
} finally {
  await client.end();
}
