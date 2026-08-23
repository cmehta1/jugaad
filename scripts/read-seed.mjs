import { readFileSync } from "node:fs";

export function readSeed(path = "src/lib/demo-data.ts") {
  const src = readFileSync(path, "utf8");
  const start = src.indexOf("= [") + 2;
  return JSON.parse(src.slice(start, src.lastIndexOf("]") + 1));
}

if (process.argv[1]?.endsWith("read-seed.mjs")) {
  const rows = readSeed();
  console.log(`${rows.length} rows`);
  rows.forEach((r, i) =>
    console.log(`${String(i + 1).padStart(2)} | ${r.category.padEnd(9)} | ${r.title}`)
  );
}
