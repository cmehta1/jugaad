/**
 * Manage the moderator list without the dashboard.
 *
 *   node scripts/admins.mjs list
 *   node scripts/admins.mjs add someone@gmail.com [more@gmail.com ...]
 *   node scripts/admins.mjs remove someone@gmail.com
 *
 * Uses SUPABASE_SERVICE_ROLE_KEY from .env.local — server-only, never shipped.
 */
import { readFileSync } from "node:fs";

for (const line of readFileSync(".env.local", "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m) process.env[m[1]] ??= m[2];
}
const U = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
const S = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!U || !S) { console.error("Missing Supabase env vars — run from the repo root."); process.exit(1); }

const H = { apikey: S, Authorization: `Bearer ${S}`, "Content-Type": "application/json" };
const api = async (path, init = {}) => {
  const r = await fetch(`${U}/rest/v1/${path}`, { ...init, headers: { ...H, ...(init.headers ?? {}) } });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
};

const [cmd, ...args] = process.argv.slice(2);

if (cmd === "list" || !cmd) {
  const rows = await api("admins?select=email,added_by,created_at&order=created_at");
  if (!rows.length) console.log("  no moderators yet — anyone with ADMIN_PASSCODE can still get in");
  for (const r of rows) console.log(`  ${r.email.padEnd(34)} added by ${r.added_by ?? "—"}`);
} else if (cmd === "add") {
  const emails = args.map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (!emails.length) { console.error("  give at least one email"); process.exit(1); }
  const bad = emails.filter((e) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
  if (bad.length) { console.error("  not an email address:", bad.join(", ")); process.exit(1); }
  await api("admins", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify(emails.map((email) => ({ email, added_by: "cli" }))),
  });
  console.log(`  added ${emails.length}: ${emails.join(", ")}`);
} else if (cmd === "remove") {
  const email = (args[0] ?? "").trim().toLowerCase();
  if (!email) { console.error("  give an email"); process.exit(1); }
  const rows = await api("admins?select=email");
  if (rows.length <= 1 && rows.some((r) => r.email === email)) {
    console.error("  refusing: that is the last moderator. Add another first.");
    process.exit(1);
  }
  await api(`admins?email=eq.${encodeURIComponent(email)}`, { method: "DELETE" });
  console.log(`  removed ${email}`);
} else {
  console.error("  usage: list | add <email...> | remove <email>");
  process.exit(1);
}
