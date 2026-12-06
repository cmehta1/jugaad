"use client";

import { useState } from "react";
import { CheckCircle2, Wrench } from "lucide-react";
import { useVotes } from "@/components/votes-provider";
import { cn, compactNumber } from "@/lib/utils";
import type { Jugaad } from "@/lib/types";
import type { Dict } from "@/lib/i18n/types";

export function VoteButtons({
  jugaad,
  size = "md",
  t,
}: {
  jugaad: Jugaad;
  size?: "sm" | "md";
  /** Optional: cards inside server components pass it; others fall back. */
  t?: Pick<Dict, "upvote" | "tried" | "triedIt">;
}) {
  const { ready, has, toggle } = useVotes();
  // One vote in flight at a time. Without this a double click counts twice
  // locally while the second write is a no-op, and the number drifts.
  const [busy, setBusy] = useState(false);
  const [upvotes, setUpvotes] = useState(jugaad.upvotes);
  const [tried, setTried] = useState(jugaad.tried_count);
  const [stamped, setStamped] = useState(false);

  const upvoted = has(jugaad.id, "upvote");
  const triedIt = has(jugaad.id, "tried");

  // whitespace-nowrap + shrink-0: on a narrow card the label used to wrap onto
  // a second line and shove the count past the card's edge.
  const base = cn(
    "inline-flex shrink-0 items-center gap-1.5 rounded-full border font-bold whitespace-nowrap transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-60",
    size === "sm" ? "h-8 px-3 text-xs" : "h-9 px-3.5 text-sm"
  );

  // Cards are too narrow for the full sentence; the detail page is not.
  const triedLabel = triedIt ? (t?.triedIt ?? "Tried") : (t?.tried ?? "Tried?");

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-pressed={upvoted}
        aria-label={upvoted ? "Remove your vote" : (t?.upvote ?? "Kaam karta hai")}
        disabled={!ready || busy}
        onClick={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          setBusy(true);
          try {
            const delta = await toggle(jugaad.id, "upvote");
            setUpvotes((n) => n + delta);
          } finally {
            setBusy(false);
          }
        }}
        className={cn(
          base,
          upvoted
            ? "border-saffron bg-saffron text-white"
            : "border-line surface-raised hover:border-saffron hover:text-saffron"
        )}
      >
        <Wrench className={cn(size === "sm" ? "size-3.5" : "size-4", upvoted && "rotate-12")} />
        {compactNumber(upvotes)}
      </button>

      <button
        type="button"
        aria-pressed={triedIt}
        aria-label={triedIt ? "You tried this jugaad" : "Mark that you tried this jugaad"}
        disabled={!ready || busy}
        onClick={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          setBusy(true);
          try {
            const delta = await toggle(jugaad.id, "tried");
            setTried((n) => n + delta);
            if (delta > 0) {
              setStamped(true);
              setTimeout(() => setStamped(false), 1400);
            }
          } finally {
            setBusy(false);
          }
        }}
        className={cn(
          base,
          "relative",
          triedIt
            ? "border-tota bg-tota text-white"
            : "border-line surface-raised hover:border-tota hover:text-tota"
        )}
      >
        <CheckCircle2 className={size === "sm" ? "size-3.5" : "size-4"} />
        {triedLabel}
        {tried > 0 && <span className="opacity-70">{compactNumber(tried)}</span>}

        {stamped && (
          <span
            aria-hidden
            className="animate-stamp pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded-md border-2 border-tota px-2 py-0.5 text-[10px] font-black tracking-widest text-tota uppercase"
          >
            Chal gaya
          </span>
        )}
      </button>
    </div>
  );
}
