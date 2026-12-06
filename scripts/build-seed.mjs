/**
 * Single source of truth -> both data files.
 *
 *   scripts/core-jugaads.mjs   the 28 originals, each with hand-drawn art
 *   scripts/more-jugaads.mjs   the long tail, drawn on category panels
 *   scripts/desi-jugaads*.mjs  Hindi and Hinglish, same treatment
 *   scripts/jugaads/           the bulk corpus, by category and by domain
 *        |
 *        +--> supabase/seed.sql        production
 *        +--> src/lib/demo-data.ts     offline fallback
 *
 * Run after editing either list:  node scripts/build-seed.mjs
 */
import { writeFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { CORE_JUGAADS } from "./core-jugaads.mjs";
import { MORE_JUGAADS } from "./more-jugaads.mjs";
import { DESI_JUGAADS } from "./desi-jugaads.mjs";
import { DESI_JUGAADS_2 } from "./desi-jugaads-2.mjs";
import { BATCHED_JUGAADS } from "./jugaads/index.mjs";

const slugify = (t) =>
  t.toLowerCase().replace(/['']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);

/** Stable uuid from the title, so demo links survive a rebuild. */
function idFor(title) {
  const h = createHash("md5").update(title).digest("hex");
  return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20,32)}`;
}

/**
 * Spread created_at back in time so "trending" and "new" have something to
 * sort by. Letting the column default to now() gave every row an identical
 * timestamp, which broke the sort tiebreak and made every card the same age.
 *
 * Counted BACKWARDS from a fixed recent date, never forwards. Stepping forward
 * from a start date put 70 rows in the future once the list passed 220 entries,
 * and a future created_at makes the trending expression raise a negative number
 * to a fractional power — Postgres 2201F, and every page 500s.
 */
const NEWEST = Date.UTC(2026, 7, 20, 10, 0, 0);
const dateFor = (i, total) =>
  new Date(NEWEST - (total - 1 - i) * 6 * 3600_000).toISOString().replace(".000Z", "Z");

const SOURCE = [
  ...CORE_JUGAADS.map((j) => ({ ...j, tags: j.problem_tags, up: j.upvotes, tried: j.tried_count })),
  ...MORE_JUGAADS.map((j) => ({ ...j, description: j.desc, art: false })),
  ...DESI_JUGAADS.map((j) => ({ ...j, description: j.desc, art: false })),
  ...DESI_JUGAADS_2.map((j) => ({ ...j, description: j.desc, art: false })),
  ...BATCHED_JUGAADS.map((j) => ({ ...j, art: false })),
];
const ALL_COUNT = SOURCE.length;

const all = SOURCE.map((j, i) => {
  const slug = slugify(j.title);
  const artPath = `/seed/${slug}.svg`;
  return {
    id: idFor(j.title),
    title: j.title,
    description: j.description ?? j.desc,
    // Only the originals have a drawing; the rest fall through to the
    // category panel JugaadMedia draws when image_url is null.
    image_url: j.art && existsSync(`public${artPath}`) ? artPath : null,
    image_urls: [],
    video_url: null,
    category: j.category,
    suggested_category: null,
    problem_tags: j.tags,
    // The structured recipe. Null/empty on entries not yet converted, and the
    // page falls back to `description` for those.
    kahan: j.kahan ?? null,
    saman: j.saman ?? [],
    kaise: j.kaise ?? [],
    kyun: j.kyun ?? null,
    kab_nahi: j.kabNahi ?? null,
    saavdhani: j.saavdhani ?? null,
    // Seed content starts at zero. The `up`/`tried` numbers in the source
    // lists are ignored on purpose: inventing engagement to look busy is a
    // small lie, and it also makes the trending sort rank fiction above the
    // jugaads real people actually voted for.
    upvotes: 0,
    tried_count: 0,
    status: "approved",
    user_id: null,
    submitter_name: "Jugaad.fyi",
    created_at: dateFor(i, ALL_COUNT),
  };
});

// ---- validation before anything is written
const problems = [];
const seen = new Set();
for (const j of all) {
  if (seen.has(j.title)) problems.push(`duplicate title: ${j.title}`);
  seen.add(j.title);
  if (j.title.length < 5 || j.title.length > 90) problems.push(`title length ${j.title.length}: ${j.title}`);
  if (j.description.length < 10 || j.description.length > 1500) problems.push(`description length: ${j.title}`);
  if (!j.problem_tags?.length) problems.push(`no tags: ${j.title}`);
  // A half-filled recipe renders as labelled headings around nothing, so the
  // three load-bearing parts arrive together or not at all.
  const parts = [j.kaise.length > 0, Boolean(j.kyun), Boolean(j.kab_nahi)];
  if (parts.some(Boolean) && !parts.every(Boolean)) {
    problems.push(`partial recipe (needs kaise + kyun + kabNahi): ${j.title}`);
  }
  if (j.kaise.length && !j.kahan) problems.push(`recipe without kahan: ${j.title}`);
  if (j.upvotes !== 0 || j.tried_count !== 0) problems.push(`seeded with fake counts: ${j.title}`);
}
// Two jugaads that say the same thing in different words are worse than one:
// a reader searching gets the same answer twice, and neither card earns its
// place. Exact titles never caught these, so compare the words themselves.
{
  const words = (t) =>
    t.toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 2);
  const prose = (j) =>
    [j.title, j.description, j.kahan, ...j.saman, ...j.kaise, j.kyun, j.kab_nahi]
      .filter(Boolean)
      .join(" ");
  const sigs = all.map((j) => new Set(words(prose(j))));
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      let shared = 0;
      for (const w of sigs[i]) if (sigs[j].has(w)) shared++;
      const score = shared / (sigs[i].size + sigs[j].size - shared);
      if (score > 0.42) {
        problems.push(`near-duplicate (${score.toFixed(2)}): "${all[i].title}" / "${all[j].title}"`);
      }
    }
  }
}

if (problems.length) {
  console.error(`Refusing to write. ${problems.length} problem(s):`);
  problems.slice(0, 20).forEach((p) => console.error("  " + p));
  process.exit(1);
}

// ---- demo-data.ts
writeFileSync(
  "src/lib/demo-data.ts",
  `import type { Jugaad } from "@/lib/types";

/**
 * Offline fallback so \`npm run dev\` shows a full site before Supabase is wired
 * up. GENERATED by scripts/build-seed.mjs — edit the source lists, not this.
 */
export const DEMO_JUGAADS: Jugaad[] = ${JSON.stringify(all, null, 2)};
`
);

// ---- seed.sql
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
// Always cast: a bare `array[]` is untyped and Postgres refuses it with
// "cannot determine type of empty array". Most rows have empty saman/kaise.
const arr = (a) => `array[${a.map(q).join(",")}]::text[]`;
const nq = (s) => (s ? q(s) : "null");
const val = (j) =>
  `(${q(j.id)},\n ${q(j.title)},\n ${q(j.description)},\n ${j.image_url ? q(j.image_url) : "null"},\n ` +
  `${q(j.category)}, ${arr(j.problem_tags)}, 'approved', 'Jugaad.fyi',\n ` +
  `${nq(j.kahan)}, ${arr(j.saman)}, ${arr(j.kaise)},\n ${nq(j.kyun)},\n ${nq(j.kab_nahi)}, ${nq(j.saavdhani)},\n ` +
  `${q(j.created_at)})`;

writeFileSync(
  "supabase/seed.sql",
  `-- =====================================================================
--  Jugaad.fyi — seed content. Run AFTER schema.sql.
--  ${all.length} jugaads every Indian household already half-knows.
--  GENERATED by scripts/build-seed.mjs — do not edit by hand.
--
--  Safe to re-run. Each row carries a uuid derived from its title, so a
--  second run UPDATES the row it wrote last time instead of replacing it:
--  ids stay put, shared links keep working, and votes are never cascaded
--  away. upvotes, tried_count, status and user_id are deliberately NOT in
--  the update list — those belong to visitors, not to this file.
--
--  Renaming a jugaad changes its uuid, so the old row is removed by the
--  delete at the end and the renamed one arrives fresh. That is the one
--  case where a link can still break.
-- =====================================================================

insert into public.jugaads
  (id, title, description, image_url, category, problem_tags, status, submitter_name,
   kahan, saman, kaise, kyun, kab_nahi, saavdhani, created_at)
values
${all.map(val).join(",\n\n")}
on conflict (id) do update set
  title         = excluded.title,
  description   = excluded.description,
  image_url     = excluded.image_url,
  category      = excluded.category,
  problem_tags  = excluded.problem_tags,
  kahan         = excluded.kahan,
  saman         = excluded.saman,
  kaise         = excluded.kaise,
  kyun          = excluded.kyun,
  kab_nahi      = excluded.kab_nahi,
  saavdhani     = excluded.saavdhani,
  created_at    = excluded.created_at;

-- Seed rows this file no longer produces: entries that were renamed, and the
-- near-duplicates dropped from the corpus. User submissions have a user_id
-- and are never touched.
delete from public.jugaads
where user_id is null
  and submitter_name = 'Jugaad.fyi'
  and id <> all (array[${all.map((j) => q(j.id)).join(",")}]::uuid[]);
`
);

const withArt = all.filter((j) => j.image_url).length;
const withRecipe = all.filter((j) => j.kaise.length).length;
console.log(`${all.length} jugaads  (${withArt} with artwork, ${all.length - withArt} on category panels)`);
console.log(`${withRecipe} in the structured format, ${all.length - withRecipe} still prose-only`);
console.log("wrote src/lib/demo-data.ts and supabase/seed.sql");
