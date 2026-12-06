import "server-only";
import { supabaseServer } from "./server";
import { DEMO_JUGAADS } from "@/lib/demo-data";
import { searchDemo } from "@/lib/search";
import type { Jugaad, LeaderboardRow, Profile, SortKey } from "@/lib/types";

/**
 * Until Supabase is configured the site runs on the bundled seed rows, so
 * `npm run dev` shows a real feed on the first try instead of an error page.
 */
function isConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && !url.includes("placeholder") && !key.includes("placeholder"));
}

export function isDemoMode() {
  return !isConfigured();
}

function demoFeed(opts: { q?: string; cat?: string; sort?: SortKey; limit?: number; offset?: number }) {
  const q = (opts.q ?? "").trim();
  const inCategory = DEMO_JUGAADS.filter((j) => !opts.cat || j.category === opts.cat);

  // searchDemo mirrors the search_jugaads RPC and returns rows already ordered
  // by relevance; with a query that ordering wins over the sort control.
  const from = opts.offset ?? 0;
  let rows = searchDemo(inCategory, q);
  if (q) return rows.slice(from, from + (opts.limit ?? PAGE_SIZE));

  const score = (j: Jugaad) => {
    const hours = (Date.now() - new Date(j.created_at).getTime()) / 3.6e6;
    return (j.upvotes + j.tried_count * 2) / Math.pow(hours + 2, 0.8);
  };

  if (opts.sort === "new") rows = [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));
  else if (opts.sort === "top") rows = [...rows].sort((a, b) => b.upvotes - a.upvotes);
  else rows = [...rows].sort((a, b) => score(b) - score(a));

  return rows.slice(from, from + (opts.limit ?? PAGE_SIZE));
}

/** One screenful. Divisible by 2, 3 and 4 so no grid row is left ragged. */
export const PAGE_SIZE = 24;

export async function getFeed(opts: {
  q?: string;
  cat?: string;
  sort?: SortKey;
  limit?: number;
  offset?: number;
}) {
  if (isDemoMode()) return demoFeed(opts);

  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc("search_jugaads", {
    q: opts.q ?? "",
    cat: opts.cat ?? null,
    sort: opts.sort ?? "trending",
    lim: opts.limit ?? PAGE_SIZE,
    off: opts.offset ?? 0,
  });
  if (error) throw error;
  return (data ?? []) as Jugaad[];
}

/**
 * The feed's first render needs the rows *and* the total. Fetching them with
 * two RPCs costs two round trips to Mumbai — about 350ms each from outside
 * India, which at this corpus size is most of the page's latency. One call
 * returns both, and the count comes from the same filtered set so the header
 * can never disagree with the rows beneath it.
 */
export async function getFeedPage(opts: {
  q?: string;
  cat?: string;
  sort?: SortKey;
  limit?: number;
  offset?: number;
}): Promise<{ jugaads: Jugaad[]; total: number }> {
  if (isDemoMode()) {
    const rows = demoFeed(opts);
    const all = DEMO_JUGAADS.filter((j) => !opts.cat || j.category === opts.cat);
    return { jugaads: rows, total: searchDemo(all, opts.q ?? "").length };
  }

  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc("search_jugaads_page", {
    q: opts.q ?? "",
    cat: opts.cat ?? null,
    sort: opts.sort ?? "trending",
    lim: opts.limit ?? PAGE_SIZE,
    off: opts.offset ?? 0,
  });

  // The combined RPC is an optimisation, not a dependency. If the schema has
  // not been applied yet the deploy must still serve a working homepage, so
  // fall back to the two calls this replaced rather than 500.
  if (error) {
    const [jugaads, total] = await Promise.all([getFeed(opts), getFeedCount(opts)]);
    return { jugaads, total };
  }

  const rows = (data ?? []) as { jugaad: Jugaad; total: number }[];
  return {
    jugaads: rows.map((r) => r.jugaad),
    // No rows means no matches — the window function had nothing to count.
    total: rows.length ? Number(rows[0].total) : 0,
  };
}

/**
 * How many rows the current filter matches in total — not how many were
 * fetched. The feed header used to print the page size and call it a result
 * count, which was correct only while the whole database fitted on one page.
 */
export async function getFeedCount(opts: { q?: string; cat?: string }): Promise<number> {
  if (isDemoMode()) {
    const inCategory = DEMO_JUGAADS.filter((j) => !opts.cat || j.category === opts.cat);
    return searchDemo(inCategory, opts.q ?? "").length;
  }

  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc("count_jugaads", {
    q: opts.q ?? "",
    cat: opts.cat ?? null,
  });
  if (error) throw error;
  return Number(data ?? 0);
}

export async function getJugaadOfTheDay(): Promise<Jugaad | null> {
  if (isDemoMode()) {
    // Match the SQL: the day boundary is midnight in India, not UTC.
    const ist = new Date(Date.now() + 5.5 * 3600_000);
    const day = Math.floor(ist.getTime() / 86_400_000);
    return DEMO_JUGAADS[day % DEMO_JUGAADS.length] ?? null;
  }

  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc("jugaad_of_the_day");
  if (error) throw error;
  return ((data ?? [])[0] as Jugaad) ?? null;
}

export async function getJugaad(id: string): Promise<Jugaad | null> {
  if (isDemoMode()) return DEMO_JUGAADS.find((j) => j.id === id) ?? null;

  const supabase = await supabaseServer();
  const { data } = await supabase.from("jugaads").select("*").eq("id", id).maybeSingle();
  return (data as Jugaad) ?? null;
}

/**
 * Everything on /me: the visitor's profile, what they submitted (pending and
 * rejected included), and the jugaads they upvoted or ticked as tried.
 *
 * No filter on user_id is strictly needed for submissions — the select policy
 * already narrows to `status = 'approved' or user_id = auth.uid()` — but we
 * scope it explicitly so the intent survives a policy edit. Votes are narrowed
 * by their own policy to the caller's rows.
 */
export async function getMyJugaads(): Promise<{
  profile: Profile | null;
  jugaads: Jugaad[];
  upvoted: Jugaad[];
  tried: Jugaad[];
  isAnonymous: boolean;
} | null> {
  if (isDemoMode()) return null;

  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const [{ data: profile }, { data: jugaads }, { data: votes }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", auth.user.id).maybeSingle(),
    supabase
      .from("jugaads")
      .select("*")
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("votes")
      .select("kind, created_at, jugaad:jugaads(*)")
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false }),
  ]);

  // A vote outlives its jugaad being un-approved, in which case RLS returns no
  // embedded row — drop those rather than rendering a hole in the grid.
  // Without generated DB types, supabase-js widens an embedded row to an array,
  // so normalise before use rather than trusting the inferred shape.
  const rows = (votes ?? []) as unknown as { kind: string; jugaad: Jugaad | Jugaad[] | null }[];
  const byKind = (kind: "upvote" | "tried") =>
    rows
      .filter((v) => v.kind === kind)
      .map((v) => (Array.isArray(v.jugaad) ? v.jugaad[0] : v.jugaad))
      .filter((j): j is Jugaad => Boolean(j));

  return {
    profile: (profile as Profile) ?? null,
    jugaads: (jugaads ?? []) as Jugaad[],
    upvoted: byKind("upvote"),
    tried: byKind("tried"),
    isAnonymous: Boolean(auth.user.is_anonymous),
  };
}

/**
 * Every approved jugaad's id and last-changed date, for the sitemap.
 *
 * Deliberately not `select("*")`: the sitemap needs two columns out of several
 * hundred rows, and pulling the full recipe text for each one would be most of
 * a megabyte of egress on a free tier, every time a crawler refreshes it.
 */
export async function getSitemapRows(): Promise<{ id: string; created_at: string }[]> {
  if (isDemoMode()) {
    return DEMO_JUGAADS.map((j) => ({ id: j.id, created_at: j.created_at }));
  }

  const supabase = await supabaseServer();
  const { data, error } = await supabase
    .from("jugaads")
    .select("id, created_at")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(10000);
  // A sitemap that throws takes the whole route down; an incomplete one just
  // means the homepage and categories still get crawled.
  if (error) return [];
  return (data ?? []) as { id: string; created_at: string }[];
}

export async function getLeaderboard(): Promise<LeaderboardRow[]> {
  if (isDemoMode()) return [];

  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc("leaderboard", { lim: 25 });
  if (error) throw error;
  return (data ?? []) as LeaderboardRow[];
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  const out: Record<string, number> = {};

  if (isDemoMode()) {
    for (const j of DEMO_JUGAADS) out[j.category] = (out[j.category] ?? 0) + 1;
    return out;
  }

  const supabase = await supabaseServer();
  const { data } = await supabase.rpc("category_counts");
  for (const row of (data ?? []) as { category: string; count: number }[]) {
    out[row.category] = Number(row.count);
  }
  return out;
}
