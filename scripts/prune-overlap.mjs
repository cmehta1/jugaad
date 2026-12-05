/**
 * Removes entries from `victim` whose titles now also appear in `winner`.
 * Used when a rewrite pulls a jugaad into a better-written file and the old
 * copy has to go, rather than letting build-seed fail on the duplicate.
 *
 *   node scripts/prune-overlap.mjs <winner.mjs> <victim.mjs>
 */
import { readFileSync, writeFileSync } from "node:fs";

const [winner, victim] = process.argv.slice(2);
const titles = (path) =>
  [...readFileSync(path, "utf8").matchAll(/(?:^|[{\s])(?:t|title):\s*"((?:[^"\\]|\\.)*)"/gm)]
    .map((m) => m[1].replace(/\\"/g, '"'));

const keep = new Set(titles(winner));
const text = readFileSync(victim, "utf8");

// Delete by brace depth: entries span one line in some files and two in others.
const out = [];
let i = 0, cut = 0;
while (i < text.length) {
  if (text[i] !== "{") { out.push(text[i++]); continue; }
  let depth = 0, j = i, inStr = false, quote = "";
  for (; j < text.length; j++) {
    const ch = text[j];
    if (inStr) { if (ch === "\\") j++; else if (ch === quote) inStr = false; continue; }
    if (ch === '"' || ch === "'" || ch === "`") { inStr = true; quote = ch; continue; }
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (depth === 0) break; }
  }
  const end = Math.min(j + (text.slice(j + 1, j + 2) === "," ? 2 : 1), text.length);
  const block = text.slice(i, end);
  const m = block.match(/(?:^|[{\s])(?:t|title):\s*"((?:[^"\\]|\\.)*)"/);
  if (m && keep.has(m[1].replace(/\\"/g, '"'))) { cut++; i = end; continue; }
  out.push(block);
  i = end;
}
writeFileSync(victim, out.join("").replace(/\n{3,}/g, "\n\n"));
console.log(`  removed ${cut} overlapping entries from ${victim}`);
