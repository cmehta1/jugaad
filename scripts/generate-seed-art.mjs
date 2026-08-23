/**
 * Draws one SVG per seed jugaad into public/seed/ and points both data sources
 * (src/lib/demo-data.ts and supabase/seed.sql) at the result.
 *
 *   node scripts/generate-seed-art.mjs
 *
 * The art is generated rather than sourced so the repo carries no image
 * licensing, no hotlinks, and no bytes it did not produce itself.
 */
import { mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync } from "node:fs";
import { readSeed } from "./read-seed.mjs";
import { MOTIFS, CREAM, INK, GLOW } from "./motifs.mjs";

const OUT = "public/seed";

/** Categories stay single-sourced in the TS file; pull the colours back out. */
function readCategories() {
  const src = readFileSync("src/lib/categories.ts", "utf8");
  const out = {};
  const re =
    /\{\s*id:\s*"([^"]+)",\s*label:\s*"([^"]+)",\s*hindi:\s*"([^"]+)",[^}]*?emoji:\s*"([^"]+)",\s*from:\s*"([^"]+)",\s*to:\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(src))) {
    out[m[1]] = { label: m[2], hindi: m[3], emoji: m[4], from: m[5], to: m[6] };
  }
  return out;
}

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

/** Same stable hash the UI uses, so art and any fallback agree. */
function hashIndex(seed, buckets) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h % buckets;
}

/**
 * The block-print border: a row of hand-cut-looking stamps, the kind printed
 * on the edge of a dupatta. Rotated per jugaad so no two frames match.
 */
function borderStamp(id) {
  const variant = hashIndex(id + "border", 3);
  const shapes = [
    `<path d="M20 6 c 9 0 14 6 14 14 c 0 8 -5 14 -14 14 c -9 0 -14 -6 -14 -14 c 0 -8 5 -14 14 -14 Z M20 13 c -4 0 -7 3 -7 7 c 0 4 3 7 7 7 c 4 0 7 -3 7 -7 c 0 -4 -3 -7 -7 -7 Z"/>
     <path d="M20 0 l 4 6 l -8 0 Z M20 40 l 4 -6 l -8 0 Z M0 20 l 6 4 l 0 -8 Z M40 20 l -6 4 l 0 -8 Z"/>`,
    `<path d="M20 4 c 10 8 16 16 16 24 l -32 0 c 0 -8 6 -16 16 -24 Z"/>
     <circle cx="20" cy="34" r="4"/>`,
    `<path d="M6 20 l 14 -14 l 14 14 l -14 14 Z"/>
     <path d="M20 2 l 3 5 l -6 0 Z M20 38 l 3 -5 l -6 0 Z"/>`,
  ];
  return shapes[variant];
}

function svgFor(jugaad, category) {
  const draw = MOTIFS[jugaad.title];
  if (!draw) throw new Error(`No motif for: ${jugaad.title}`);

  const angle = [135, 45, 200, 315][hashIndex(jugaad.id, 4)];
  const rad = (angle * Math.PI) / 180;
  const x2 = (50 + Math.cos(rad) * 50).toFixed(2);
  const y2 = (50 + Math.sin(rad) * 50).toFixed(2);
  const x1 = (50 - Math.cos(rad) * 50).toFixed(2);
  const y1 = (50 - Math.sin(rad) * 50).toFixed(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300" role="img" aria-label="${escapeXml(jugaad.title)}">
  <title>${escapeXml(jugaad.title)}</title>
  <defs>
    <linearGradient id="bg" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">
      <stop offset="0" stop-color="${category.from}"/>
      <stop offset="1" stop-color="${category.to}"/>
    </linearGradient>
    <pattern id="weave" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="13" height="13" fill="none"/>
      <rect width="2" height="13" fill="#ffffff" opacity=".38"/>
      <rect y="6" width="13" height="2" fill="#000000" opacity=".10"/>
    </pattern>
    <pattern id="stamp" width="40" height="40" patternUnits="userSpaceOnUse">
      <g fill="${CREAM}" opacity=".38">${borderStamp(jugaad.id)}</g>
    </pattern>
  </defs>

  <rect width="400" height="300" fill="url(#bg)"/>
  <rect width="400" height="300" fill="url(#weave)" opacity=".5"/>

  <!-- printed border -->
  <rect x="0" y="0" width="400" height="26" fill="url(#stamp)"/>
  <rect x="0" y="274" width="400" height="26" fill="url(#stamp)"/>
  <rect x="8" y="30" width="384" height="240" fill="none" stroke="${CREAM}" stroke-width="2" opacity=".45" rx="4"/>

  <!-- the jugaad itself -->
  <g transform="translate(0 6) scale(0.86) translate(32 20)">${draw()}</g>

  <!-- category caption -->
  <g transform="translate(20 268)">
    <text font-family="ui-sans-serif, system-ui, 'Segoe UI', Roboto, sans-serif" font-size="15" fill="${CREAM}">
      <tspan font-weight="800" letter-spacing="2.2" opacity=".95">${category.label.toUpperCase()}</tspan><tspan dx="12" font-family="'Noto Sans Devanagari', 'Nirmala UI', ui-sans-serif, system-ui, sans-serif" opacity=".72">${category.hindi}</tspan>
    </text>
  </g>
  <circle cx="374" cy="262" r="9" fill="${GLOW}" stroke="${INK}" stroke-width="3"/>
</svg>
`;
}

function escapeXml(str) {
  return str.replace(/[<>&'"]/g, (ch) => `&${{ "<": "lt", ">": "gt", "&": "amp", "'": "apos", '"': "quot" }[ch]};`);
}

// ---------------------------------------------------------------- run

const categories = readCategories();
const rows = readSeed();

mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT).filter((f) => f.endsWith(".svg"))) rmSync(`${OUT}/${f}`);

const missing = rows.filter((r) => !MOTIFS[r.title]).map((r) => r.title);
if (missing.length) {
  console.error(`Missing motifs for ${missing.length}:\n  ${missing.join("\n  ")}`);
  process.exit(1);
}

const paths = new Map();
for (const row of rows) {
  const category = categories[row.category];
  if (!category) throw new Error(`Unknown category "${row.category}" on "${row.title}"`);
  const slug = slugify(row.title);
  writeFileSync(`${OUT}/${slug}.svg`, svgFor(row, category));
  paths.set(row.title, `/seed/${slug}.svg`);
}
console.log(`wrote ${paths.size} svg files to ${OUT}/`);

// ---- patch demo-data.ts: set image_url on every row, by title
{
  const file = "src/lib/demo-data.ts";
  const src = readFileSync(file, "utf8");
  const start = src.indexOf("= [") + 2;
  const head = src.slice(0, start);
  const data = JSON.parse(src.slice(start, src.lastIndexOf("]") + 1));
  for (const row of data) row.image_url = paths.get(row.title) ?? null;
  writeFileSync(file, `${head}${JSON.stringify(data, null, 2)};\n`);
  console.log(`patched ${file}`);
}

// ---- patch seed.sql: add image_url to the column list and to every tuple
{
  const file = "supabase/seed.sql";
  let sql = readFileSync(file, "utf8");

  sql = sql.replace(
    /insert into public\.jugaads \(([^)]*)\)/,
    (m, cols) => (cols.includes("image_url") ? m : `insert into public.jugaads (${cols.replace("description,", "description, image_url,")})`)
  );

  // Each tuple opens with ('Title', then the description string. Insert the
  // path straight after the description literal, before the category.
  let patched = 0;
  sql = sql.replace(
    /\('((?:[^']|'')*)',\n(\s*)'((?:[^']|'')*)',\n(\s*)(?:'\/seed\/[^']*',\n\s*)?'([a-z]+)',/g,
    (m, title, i1, desc, i2, cat) => {
      const key = title.replace(/''/g, "'");
      const path = paths.get(key);
      if (!path) return m;
      patched++;
      return `('${title}',\n${i1}'${desc}',\n${i2}'${path}',\n${i2}'${cat}',`;
    }
  );
  writeFileSync(file, sql);
  console.log(`patched ${file} (${patched} rows)`);
  if (patched !== rows.length) {
    console.error(`WARNING: patched ${patched} sql rows but expected ${rows.length}`);
    process.exit(1);
  }
}
