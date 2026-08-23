import "server-only";
import { supabaseServer } from "./server";
import { DEMO_JUGAADS } from "@/lib/demo-data";
import type { Jugaad, LeaderboardRow, SortKey } from "@/lib/types";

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

function demoFeed(opts: { q?: string; cat?: string; sort?: SortKey; limit?: number }) {
  const q = (opts.q ?? "").trim().toLowerCase();
  let rows = DEMO_JUGAADS.filter((j) => {
    if (opts.cat && j.category !== opts.cat) return false;
    if (!q) return true;
    return (
      j.title.toLowerCase().includes(q) ||
      j.description.toLowerCase().includes(q) ||
      j.problem_tags.some((t) => t.includes(q))
    );
  });

  const score = (j: Jugaad) => {
    const hours = (Date.now() - new Date(j.created_at).getTime()) / 3.6e6;
    return (j.upvotes + j.tried_count * 2) / Math.pow(hours + 2, 0.8);
  };

  if (opts.sort === "new") rows = [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));
  else if (opts.sort === "top") rows = [...rows].sort((a, b) => b.upvotes - a.upvotes);
  else rows = [...rows].sort((a, b) => score(b) - score(a));

  return rows.slice(0, opts.limit ?? 40);
}

export async function getFeed(opts: { q?: string; cat?: string; sort?: SortKey; limit?: number }) {
  if (isDemoMode()) return demoFeed(opts);

  const supabase = await supabaseServer();
  const { data, error } = await supabase.rpc("search_jugaads", {
    q: opts.q ?? "",
    cat: opts.cat ?? null,
    sort: opts.sort ?? "trending",
    lim: opts.limit ?? 40,
    off: 0,
  });
  if (error) throw error;
  return (data ?? []) as Jugaad[];
}

export async function getJugaadOfTheDay(): Promise<Jugaad | null> {
  if (isDemoMode()) {
    const day = Math.floor(Date.now() / 86_400_000);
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
