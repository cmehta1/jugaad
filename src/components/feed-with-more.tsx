"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { JugaadGrid } from "@/components/jugaad-grid";
import { Button } from "@/components/ui/button";
import { loadMoreJugaads } from "@/app/feed-actions";
import type { Jugaad, SortKey } from "@/lib/types";
import type { Dict } from "@/lib/i18n/types";
import { fill } from "@/lib/i18n/fill";

/**
 * The feed, plus a button that appends the next page.
 *
 * A button rather than infinite scroll: it is kinder on mobile data, it leaves
 * the footer reachable, and it does not fight the back button.
 */
export function FeedWithMore({
  initial,
  total,
  q,
  cat,
  sort,
  t,
}: {
  initial: Jugaad[];
  total: number;
  q?: string;
  cat?: string;
  sort?: SortKey;
  t: Dict;
}) {
  const [rows, setRows] = useState(initial);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // A new filter re-renders this component with fresh props; without this the
  // old pages would stay stacked underneath the new first page.
  useEffect(() => {
    setRows(initial);
    setError(null);
  }, [initial]);

  const remaining = total - rows.length;

  function loadMore() {
    setError(null);
    start(async () => {
      try {
        const next = await loadMoreJugaads({ q, cat, sort, offset: rows.length });
        if (next.length === 0) {
          // Nothing came back but the count said there should be — stop asking.
          setRows((r) => [...r]);
          setError(t.noMore);
          return;
        }
        // Guard against a double-click racing in the same page twice.
        setRows((r) => {
          const seen = new Set(r.map((j) => j.id));
          return [...r, ...next.filter((j) => !seen.has(j.id))];
        });
      } catch {
        setError(t.loadFailed);
      }
    });
  }

  return (
    <>
      <JugaadGrid jugaads={rows} />

      <div className="mt-10 flex flex-col items-center gap-3">
        {remaining > 0 && (
          <Button size="lg" variant="outline" onClick={loadMore} disabled={pending}>
            {pending ? (
              <>
                <Loader2 className="animate-spin" /> {t.loading}
              </>
            ) : (
              <>{t.loadMore}</>
            )}
          </Button>
        )}

        <p aria-live="polite" className="text-sm text-muted">
          {error ? (
            <span className="font-semibold text-rani">{error}</span>
          ) : remaining > 0 ? (
            <>{fill(t.showingOf, { shown: rows.length, total })}</>
          ) : (
            <>{fill(t.thatIsAll, { total })}</>
          )}
        </p>
      </div>
    </>
  );
}
