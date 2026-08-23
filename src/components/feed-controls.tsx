"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { cn } from "@/lib/utils";
import type { SortKey } from "@/lib/types";

const SORTS: { id: SortKey; label: string }[] = [
  { id: "trending", label: "Trending" },
  { id: "top", label: "All-time" },
  { id: "new", label: "Newest" },
];

export function FeedControls({ counts }: { counts: Record<string, number> }) {
  const router = useRouter();
  const params = useSearchParams();
  const activeCat = params.get("cat") ?? "";
  const activeSort = (params.get("sort") as SortKey) ?? "trending";
  const query = params.get("q") ?? "";

  function set(patch: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) v ? next.set(k, v) : next.delete(k);
    router.push(`/?${next.toString()}#feed`, { scroll: false });
  }

  return (
    <div className="space-y-3">
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <Chip active={!activeCat} onClick={() => set({ cat: null })}>
          All
        </Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c.id} active={activeCat === c.id} onClick={() => set({ cat: c.id })}>
            <span aria-hidden>{c.emoji}</span>
            {c.label}
            {counts[c.id] ? <span className="opacity-50">{counts[c.id]}</span> : null}
          </Chip>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="surface-sunken inline-flex rounded-full p-1">
          {SORTS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => set({ sort: s.id === "trending" ? null : s.id })}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-sm font-bold transition",
                activeSort === s.id ? "surface-raised shadow-sm" : "text-muted hover:text-[var(--text)]"
              )}
            >
              {s.label}
            </button>
          ))}
        </div>

        {query && (
          <button
            type="button"
            onClick={() => set({ q: null })}
            className="inline-flex items-center gap-1.5 rounded-full border border-saffron bg-saffron/10 px-3 py-1.5 text-sm font-bold text-saffron"
          >
            “{query}” <X className="size-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-bold transition",
        active
          ? "border-ink bg-ink text-paper dark:border-white dark:bg-white dark:text-ink"
          : "border-line surface-raised hover:border-saffron"
      )}
    >
      {children}
    </button>
  );
}
