import type { Metadata } from "next";
import Link from "next/link";
import { LevelBadge } from "@/components/level-badge";
import { Button } from "@/components/ui/button";
import { LEVELS, levelOf, nextLevel } from "@/lib/levels";
import { getLeaderboard } from "@/lib/supabase/queries";
import { compactNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "The most resourceful people on Jugaad.fyi.",
};
export const revalidate = 300;

export default async function LeaderboardPage() {
  const rows = await getLeaderboard();
  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <header className="text-center">
        <p className="font-deva text-sm font-bold tracking-widest text-saffron uppercase">
          सबसे बड़े जुगाड़ू
        </p>
        <h1 className="mt-2 text-4xl sm:text-5xl">Top Jugaadus</h1>
        <p className="mx-auto mt-3 max-w-md text-muted">
          Ten points for every approved jugaad, one point for every upvote it earns.
        </p>
      </header>

      {/* How the levels work */}
      <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {LEVELS.map((level) => (
          <div key={level.id} className="surface-raised rounded-xl border border-line p-4 text-center">
            <div className="text-2xl" aria-hidden>
              {level.emoji}
            </div>
            <p className="mt-1 font-display font-extrabold">{level.name}</p>
            <p className="font-deva text-xs text-muted">{level.hindi}</p>
            <p className="mt-1 text-xs font-semibold text-muted">{level.min}+ points</p>
          </div>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="surface-raised mt-10 rounded-card border-2 border-dashed border-line-strong p-10 text-center">
          <p className="text-4xl" aria-hidden>
            🏆
          </p>
          <h2 className="mt-3 text-xl">The board is empty</h2>
          <p className="mt-2 text-sm text-muted">
            First approved jugaad takes the top spot. It could be yours.
          </p>
          <Link href="/submit">
            <Button className="mt-5">Add a jugaad</Button>
          </Link>
        </div>
      ) : (
        <ol className="mt-10 space-y-2">
          {rows.map((row, i) => {
            const level = levelOf(row.score);
            const next = nextLevel(row.score);
            return (
              <li
                key={row.id}
                className="surface-raised flex items-center gap-3 rounded-xl border border-line p-3 sm:p-4"
              >
                <span className="w-8 shrink-0 text-center font-display text-lg font-extrabold text-muted">
                  {medals[i] ?? i + 1}
                </span>
                <span className="grid size-11 shrink-0 place-items-center rounded-full surface-sunken text-xl" aria-hidden>
                  {row.avatar_emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{row.display_name}</p>
                  <p className="text-xs text-muted">
                    {row.approved_count} jugaads · {compactNumber(row.upvotes_received)} upvotes
                    {next && ` · ${next.remaining} to ${next.level.name}`}
                  </p>
                </div>
                <LevelBadge level={level} className="hidden sm:inline-flex" />
                <span className="w-14 shrink-0 text-right font-display text-lg font-extrabold text-saffron">
                  {compactNumber(row.score)}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
