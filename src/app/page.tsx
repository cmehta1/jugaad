import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { FeedControls } from "@/components/feed-controls";
import { Hero } from "@/components/hero";
import { FeedWithMore } from "@/components/feed-with-more";
import { JugaadOfTheDay } from "@/components/jugaad-of-the-day";
import { Skeleton } from "@/components/ui/skeleton";
import { fill, getDict } from "@/lib/i18n";
import {
  getCategoryCounts,
  getFeedPage,
  getJugaadOfTheDay,
  isDemoMode,
} from "@/lib/supabase/queries";
import type { SortKey } from "@/lib/types";

export const revalidate = 60;

type SearchParams = Promise<{ q?: string; cat?: string; sort?: string }>;

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const { q = "", cat = "", sort } = await searchParams;
  const sortKey = (["trending", "new", "top"] as const).includes(sort as SortKey)
    ? (sort as SortKey)
    : "trending";

  const [page, potd, counts, t] = await Promise.all([
    getFeedPage({ q, cat, sort: sortKey }),
    getJugaadOfTheDay(),
    getCategoryCounts(),
    getDict(),
  ]);
  const { jugaads: feed, total: matching } = page;

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const filtered = Boolean(q || cat);

  return (
    <>
      {isDemoMode() && (
        <div className="border-b border-line bg-marigold px-4 py-2 text-center text-sm font-semibold text-ink">
          Demo mode — showing the bundled seed content. Add your Supabase keys to{" "}
          <code className="rounded bg-ink/10 px-1">.env.local</code> to turn on voting and
          submissions.
        </div>
      )}

      <Suspense fallback={<div className="h-80 surface-sunken" />}>
        <Hero total={total} t={t} />
      </Suspense>

      {potd && !filtered && <JugaadOfTheDay jugaad={potd} />}

      <section id="feed" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-12">
        <div className="mb-5 flex flex-wrap items-baseline gap-3">
          <h2 className="text-2xl sm:text-3xl">
            {q ? fill(t.jugaadsFor, { q }) : cat ? t.filteredFeed : t.allJugaads}
          </h2>
          {/* The total the filter matches, not the size of the first page. */}
          <span className="text-sm font-semibold text-muted">
            {matching} {matching === 1 ? t.result : t.results}
          </span>
        </div>

        <Suspense fallback={<Skeleton className="h-12 w-full" />}>
          <FeedControls counts={counts} />
        </Suspense>

        <div className="mt-8">
          {feed.length > 0 ? (
            <FeedWithMore
              key={`${q}|${cat}|${sortKey}`}
              initial={feed}
              total={matching}
              q={q}
              cat={cat}
              sort={sortKey}
              t={t}
            />
          ) : (
            <EmptyState query={q} />
          )}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4">
        <div className="relative overflow-hidden rounded-card bg-ink px-6 py-12 text-center text-paper dark:bg-night-2">
          <span aria-hidden className="rule-print absolute inset-x-0 top-0 h-1.5" />
          <h2 className="text-3xl text-balance sm:text-4xl">
            You have definitely done one of these.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-white/70">
            The fix you improvised last week is somebody else's whole afternoon saved. Takes about a
            minute to add.
          </p>
          <Link href="/submit">
            <button className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-saffron px-7 font-bold text-white transition hover:brightness-110">
              <Plus className="size-5" /> Add your jugaad
            </button>
          </Link>
        </div>
      </section>
    </>
  );
}
