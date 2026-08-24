import Link from "next/link";
import { categoryOf } from "@/lib/categories";
import { cn, scriptFont, timeAgo } from "@/lib/utils";
import type { Jugaad } from "@/lib/types";
import { JugaadMedia } from "./jugaad-media";
import { VoteButtons } from "./vote-buttons";
import { ShareButton } from "./share-button";

export function JugaadCard({ jugaad, priority = false }: { jugaad: Jugaad; priority?: boolean }) {
  const category = categoryOf(jugaad.category);

  return (
    <article className="lift surface-raised group relative flex h-full flex-col overflow-hidden rounded-card border border-line">
      {/* the strip of tape that holds every jugaad together */}
      <span
        aria-hidden
        className="tape absolute -top-2 left-6 z-10 h-6 w-16 -rotate-6 rounded-[2px]"
      />

      <Link href={`/j/${jugaad.id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden">
          <JugaadMedia jugaad={jugaad} priority={priority} interactive={false} />
          <span className="surface-raised absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm">
            <span aria-hidden>{category.emoji}</span>
            {category.label}
          </span>
        </div>

        {/* Clamped so a long title cannot push the rest of the card around. */}
        <div className="p-4 pb-2">
          <h3
            className={cn(
              "clamp-2 text-lg leading-snug text-balance group-hover:text-saffron",
              scriptFont(jugaad.title)
            )}
          >
            {jugaad.title}
          </h3>
          <p className={cn("clamp-3 mt-1.5 text-sm leading-relaxed text-muted", scriptFont(jugaad.description))}>
            {jugaad.description}
          </p>
        </div>
      </Link>

      {/* mt-auto pins this block to the bottom, so the actions and byline line
          up across a row however long the title and tags above them run. */}
      <div className="mt-auto">
        {jugaad.problem_tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 px-4 pt-1">
            {jugaad.problem_tags.slice(0, 3).map((tag) => (
              <Link
                key={tag}
                href={`/?q=${encodeURIComponent(tag)}`}
                // 21px tall was an unhittable target on a phone; min-h-8 gives
                // it a real touch area without changing the desktop rhythm.
                className="surface-sunken inline-flex min-h-8 items-center rounded-md px-2.5 py-1 text-[11px] font-semibold text-muted hover:text-saffron sm:min-h-0 sm:px-2 sm:py-0.5"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 p-4 pt-3">
          <VoteButtons jugaad={jugaad} size="sm" />
          <ShareButton id={jugaad.id} title={jugaad.title} compact />
        </div>

        <div className="truncate border-t border-line px-4 py-2.5 text-xs text-muted">
          by <span className="font-semibold">{jugaad.submitter_name}</span> ·{" "}
          {timeAgo(jugaad.created_at)}
        </div>
      </div>
    </article>
  );
}
