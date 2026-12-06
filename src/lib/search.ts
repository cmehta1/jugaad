import { categoryOf } from "@/lib/categories";
import type { Jugaad } from "@/lib/types";

/**
 * Demo-mode search. Mirrors the `search_jugaads` RPC in supabase/schema.sql so
 * a site running without Supabase keys behaves the same as one with them.
 *
 * Postgres does the real work with tsvector + pg_trgm; this is the small
 * equivalent for 28 bundled rows — token matching, category vocabulary, and
 * trigram similarity for typos.
 */

/**
 * The same fields the SQL trigger concatenates, at the same weights.
 *
 * `saman` sits with the tags rather than the body because "balti", "nimbu",
 * "akhbaar" is what people type into the box — matching the SQL side, which
 * gives it weight B.
 */
function documentFor(j: Jugaad): { title: string; tags: string; category: string; body: string } {
  const c = categoryOf(j.category);
  return {
    title: j.title.toLowerCase(),
    tags: [...j.problem_tags, ...(j.saman ?? [])].join(" ").toLowerCase(),
    category: [j.category, c.label, c.hindi, ...c.synonyms].join(" ").toLowerCase(),
    body: [j.description, j.kahan, ...(j.kaise ?? []), j.kyun, j.kab_nahi]
      .filter(Boolean)
      .join(" ")
      .toLowerCase(),
  };
}

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    // \p{M} matters: Devanagari vowel signs and the nukta are combining marks,
    // not letters. Dropping them shatters प्याज़ into प / य / ज, and single
    // letters then prefix-match almost every row in the corpus.
    .replace(/[^\p{L}\p{N}\p{M}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Crude stemmer: enough to make "mosquitos" match "mosquito" and "wires" match
 * "wire", which is the whole reason the SQL side uses the english config.
 */
function stem(w: string): string {
  if (w.length > 4 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (w.length > 3 && (w.endsWith("es") || w.endsWith("s")) && !w.endsWith("ss")) {
    return w.endsWith("es") ? w.slice(0, -2) : w.slice(0, -1);
  }
  return w;
}

function trigrams(s: string): Set<string> {
  const p = `  ${s} `;
  const out = new Set<string>();
  for (let i = 0; i < p.length - 2; i++) out.add(p.slice(i, i + 3));
  return out;
}

/** Jaccard over trigrams — the same shape as pg_trgm's similarity(). */
function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  const A = trigrams(a);
  const B = trigrams(b);
  let shared = 0;
  for (const t of A) if (B.has(t)) shared++;
  return shared / (A.size + B.size - shared);
}

/** Best similarity of `needle` against any single word in `haystack`. */
function wordSimilarity(needle: string, haystack: string): number {
  let best = 0;
  for (const w of tokenize(haystack)) {
    const s = similarity(needle, w);
    if (s > best) best = s;
  }
  return best;
}

/**
 * Relevance for one jugaad, or null when it does not match at all.
 * Weights follow the SQL: title > tags > category > description.
 */
export function relevance(jugaad: Jugaad, query: string): number | null {
  const raw = query.trim().toLowerCase();
  if (!raw) return 0;

  const doc = documentFor(jugaad);
  const whole = `${doc.title} ${doc.tags} ${doc.category} ${doc.body}`;
  const tokens = tokenize(raw).map(stem);
  const fields: [string, number][] = [
    [doc.title, 10],
    [doc.tags, 6],
    [doc.category, 4],
    [doc.body, 2],
  ];

  let score = 0;
  let matchedAll = tokens.length > 0;

  for (const token of tokens) {
    let hit = 0;
    for (const [text, weight] of fields) {
      const words = tokenize(text).map(stem);
      if (words.some((w) => w === token || w.startsWith(token))) hit = Math.max(hit, weight);
    }
    if (hit === 0) {
      // Not present as a word — allow a fuzzy hit before giving up.
      const fuzzy = wordSimilarity(token, whole);
      if (fuzzy > 0.42) hit = fuzzy * 4;
      else matchedAll = false;
    }
    score += hit;
  }

  // A raw substring match rescues partial words mid-typing ("mosq").
  const substring = whole.includes(raw);
  if (!matchedAll && !substring) return null;

  if (doc.title.includes(raw)) score += 8;
  if (jugaad.category === raw) score += 6;
  score += wordSimilarity(raw, doc.title) * 2;

  return score;
}

export function searchDemo(rows: Jugaad[], query: string): Jugaad[] {
  const raw = query.trim();
  if (!raw) return rows;
  return rows
    .map((j) => ({ j, score: relevance(j, raw) }))
    .filter((r): r is { j: Jugaad; score: number } => r.score !== null)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.j);
}
