import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, CircleCheck, CircleSlash, Clock3, Plus, Wrench } from "lucide-react";
import { JugaadCard } from "@/components/jugaad-card";
import { LevelBadge } from "@/components/level-badge";
import { SignInPrompt } from "@/components/sign-in-prompt";
import { Button } from "@/components/ui/button";
import { levelOf, nextLevel, scoreOf } from "@/lib/levels";
import { getMyJugaads } from "@/lib/supabase/queries";
import type { Jugaad, JugaadStatus } from "@/lib/types";

export const metadata: Metadata = {
  title: "My jugaads",
  description: "Everything you have submitted to Jugaad.fyi.",
};

// Always fresh: a submission made a second ago must show up here.
export const dynamic = "force-dynamic";

const STATUS = {
  approved: { label: "Live on the site", icon: CircleCheck, tint: "#12B886" },
  pending: { label: "Waiting for review", icon: Clock3, tint: "#FFB800" },
  rejected: { label: "Not approved", icon: CircleSlash, tint: "#E0218A" },
} satisfies Record<JugaadStatus, { label: string; icon: typeof Clock3; tint: string }>;

export default async function MyJugaadsPage() {
  const mine = await getMyJugaads();

  // Demo mode, signed out, or still anonymous — all need the same nudge.
  if (!mine || mine.isAnonymous) {
    return <SignInPrompt />;
  }

  const { profile, jugaads, upvoted, tried } = mine;
  const approved = profile?.approved_count ?? 0;
  const upvotes = profile?.upvotes_received ?? 0;
  const score = scoreOf(approved, upvotes);
  const level = levelOf(score);
  const next = nextLevel(score);

  const groups = (["pending", "approved", "rejected"] as const)
    .map((status) => ({ status, rows: jugaads.filter((j) => j.status === status) }))
    .filter((g) => g.rows.length > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <header className="surface-raised rounded-card border border-line p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          {profile?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.avatar_url}
              alt=""
              className="size-16 rounded-full border-2 border-line-strong object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="grid size-16 place-items-center rounded-full border-2 border-line-strong text-2xl">
              {profile?.avatar_emoji ?? "🛠️"}
            </span>
          )}

          <div className="min-w-0">
            <h1 className="truncate text-3xl sm:text-4xl">{profile?.display_name ?? "Jugaadu"}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <LevelBadge level={level} showHindi />
              <span className="text-sm text-muted">{score} points</span>
            </div>
          </div>

          <Link href="/submit" className="ml-auto">
            <Button>
              <Plus /> Add jugaad
            </Button>
          </Link>
        </div>

        <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-5 text-center">
          {[
            ["Submitted", jugaads.length],
            ["Approved", approved],
            ["Upvotes earned", upvotes],
          ].map(([label, value]) => (
            <div key={label as string}>
              <dd className="font-display text-2xl font-extrabold">{value as number}</dd>
              <dt className="text-xs font-semibold text-muted">{label as string}</dt>
            </div>
          ))}
        </dl>

        {next && (
          <p className="mt-4 text-center text-sm text-muted">
            {next.remaining} more points to reach{" "}
            <span className="font-bold text-[var(--text)]">{next.level.name}</span> {next.level.emoji}
          </p>
        )}
      </header>

      {jugaads.length === 0 && upvoted.length === 0 && tried.length === 0 ? (
        <div className="surface-sunken mt-8 rounded-card border border-line p-12 text-center">
          <p className="text-5xl" aria-hidden>
            🧰
          </p>
          <h2 className="mt-3 text-2xl">Nothing here yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-muted">
            Har ghar mein ek jugaad hota hai. Share the one your family swears by — or start by
            upvoting the ones that already work for you.
          </p>
          <Link href="/submit" className="mt-5 inline-block">
            <Button size="lg">
              <Plus /> Add your first jugaad
            </Button>
          </Link>
        </div>
      ) : (
        <>
          {groups.map(({ status, rows }) => {
            const meta = STATUS[status];
            return (
              <Section
                key={status}
                icon={meta.icon}
                tint={meta.tint}
                title={meta.label}
                count={rows.length}
                note={
                  status === "pending"
                    ? "Every jugaad is checked by a human before it goes live. Usually within a day."
                    : undefined
                }
                rows={rows}
              />
            );
          })}

          {upvoted.length > 0 && (
            <Section
              icon={Wrench}
              tint="#FF7A18"
              title="Upvoted"
              count={upvoted.length}
              note="The ones you said kaam karta hai."
              rows={upvoted}
            />
          )}

          {tried.length > 0 && (
            <Section
              icon={CheckCircle2}
              tint="#12B886"
              title="Tried"
              count={tried.length}
              note="The ones you actually used at home."
              rows={tried}
            />
          )}
        </>
      )}
    </div>
  );
}

/** One titled block of cards. Every group on this page renders through it. */
function Section({
  icon: Icon,
  tint,
  title,
  count,
  note,
  rows,
}: {
  icon: typeof Clock3;
  tint: string;
  title: string;
  count: number;
  note?: string;
  rows: Jugaad[];
}) {
  return (
    <section className="mt-12">
      <h2 className="mb-1 flex items-center gap-2 text-2xl">
        <Icon className="size-5" style={{ color: tint }} aria-hidden />
        {title}
        <span className="text-base font-semibold text-muted">({count})</span>
      </h2>
      {note && <p className="mb-4 text-sm text-muted">{note}</p>}
      <div className="@container mt-4">
        <div className="grid grid-cols-1 gap-5 @lg:grid-cols-2 @4xl:grid-cols-3">
          {rows.map((jugaad) => (
            <JugaadCard key={jugaad.id} jugaad={jugaad} />
          ))}
        </div>
      </div>
    </section>
  );
}
