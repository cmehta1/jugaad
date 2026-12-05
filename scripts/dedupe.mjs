/**
 * Finds jugaads that say the same thing in different words and names the one
 * to drop. Exact title matching never caught these — "Chhat ki nali barish se
 * pehle saaf" and "Chhat ki nali barish se pehle" are one jugaad twice, and a
 * reader searching for it gets the same answer in two cards.
 *
 *   node scripts/dedupe.mjs          # report only
 *   node scripts/dedupe.mjs --apply  # delete the weaker of each pair
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { BATCHED_JUGAADS } from "./jugaads/index.mjs";
import { CORE_JUGAADS } from "./core-jugaads.mjs";
import { MORE_JUGAADS } from "./more-jugaads.mjs";
import { DESI_JUGAADS } from "./desi-jugaads.mjs";
import { DESI_JUGAADS_2 } from "./desi-jugaads-2.mjs";

const all = [
  ...CORE_JUGAADS.map((j) => ({ ...j, src: "core-jugaads.mjs" })),
  ...MORE_JUGAADS.map((j) => ({ title: j.title, description: j.desc, src: "more-jugaads.mjs" })),
  ...DESI_JUGAADS.map((j) => ({ title: j.title, description: j.desc, src: "desi-jugaads.mjs" })),
  ...DESI_JUGAADS_2.map((j) => ({ title: j.title, description: j.desc, src: "desi-jugaads-2.mjs" })),
  ...BATCHED_JUGAADS.map((j) => ({ ...j, src: "jugaads/" })),
];

const words = (s) =>
  s.toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 2);
const sigs = all.map((r) => new Set([...words(r.title), ...words(r.description)]));
const overlap = (a, b) => { let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i); };

const THRESHOLD = 0.42;
const drop = new Set();
for (let i = 0; i < all.length; i++) {
  if (drop.has(all[i].title)) continue;
  for (let j = i + 1; j < all.length; j++) {
    if (drop.has(all[j].title)) continue;
    if (overlap(sigs[i], sigs[j]) <= THRESHOLD) continue;
    // Keep whichever explains more; length is a rough but honest proxy for
    // "says why" once both are describing the same trick.
    const loser = all[i].description.length >= all[j].description.length ? all[j] : all[i];
    drop.add(loser.title);
  }
}

console.log(`  corpus        : ${all.length}`);
console.log(`  to remove     : ${drop.size}`);

if (!process.argv.includes("--apply")) {
  [...drop].slice(0, 10).forEach((t) => console.log("    ·", t.slice(0, 60)));
  console.log("\n  run with --apply to delete them");
  process.exit(0);
}

let removed = 0;
const files = [
  ...readdirSync("scripts/jugaads").filter((f) => f.endsWith(".mjs") && f !== "index.mjs").map((f) => `scripts/jugaads/${f}`),
  "scripts/core-jugaads.mjs", "scripts/more-jugaads.mjs",
  "scripts/desi-jugaads.mjs", "scripts/desi-jugaads-2.mjs",
];

/**
 * Entries span one line in some files and two in others, so delete by brace
 * depth rather than by line. A line-based pass orphaned the second half of
 * every two-line entry and left the file unparseable.
 */
function stripEntries(text, titles) {
  const out = [];
  let i = 0;
  let cut = 0;
  while (i < text.length) {
    if (text[i] !== "{") { out.push(text[i++]); continue; }
    let depth = 0, j = i, inStr = false, quote = "";
    for (; j < text.length; j++) {
      const ch = text[j];
      if (inStr) {
        if (ch === "\\") j++;
        else if (ch === quote) inStr = false;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") { inStr = true; quote = ch; continue; }
      if (ch === "{") depth++;
      else if (ch === "}") { depth--; if (depth === 0) break; }
    }
    const end = Math.min(j + (text.slice(j + 1, j + 2) === "," ? 2 : 1), text.length);
    const block = text.slice(i, end);
    const m = block.match(/(?:^|[{\s])(?:t|title):\s*"((?:[^"\\]|\\.)*)"/);
    const title = m ? m[1].replace(/\\"/g, '"') : null;
    if (title && titles.has(title)) { cut++; i = end; continue; }
    out.push(block);
    i = end;
  }
  return { text: out.join(""), cut };
}

for (const path of files) {
  const { text, cut } = stripEntries(readFileSync(path, "utf8"), drop);
  if (cut) writeFileSync(path, text.replace(/\n{3,}/g, "\n\n"));
  removed += cut;
}
console.log(`  removed ${removed} entries from source files`);
