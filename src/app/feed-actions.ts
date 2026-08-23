"use server";

import { getFeed, PAGE_SIZE } from "@/lib/supabase/queries";
import type { Jugaad, SortKey } from "@/lib/types";

/**
 * Next page of the feed for the "Load more" button. A server action rather
 * than a route handler so it goes through the same server-only query layer as
 * the first page — one code path, one place the filter logic lives.
 */
export async function loadMoreJugaads(opts: {
  q?: string;
  cat?: string;
  sort?: SortKey;
  offset: number;
}): Promise<Jugaad[]> {
  return getFeed({
    q: opts.q,
    cat: opts.cat,
    sort: opts.sort,
    limit: PAGE_SIZE,
    offset: Math.max(0, opts.offset),
  });
}
