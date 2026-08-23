"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { PROBLEM_PROMPTS } from "@/lib/categories";

/**
 * The thesis of the site: you arrive with a problem, not a browsing mood.
 * The ticker underneath is live — every problem is a real search.
 */
export function Hero({ total }: { total: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const [value, setValue] = useState(params.get("q") ?? "");

  useEffect(() => setValue(params.get("q") ?? ""), [params]);

  function search(q: string) {
    const next = new URLSearchParams(params.toString());
    q ? next.set("q", q) : next.delete("q");
    next.delete("cat");
    router.push(`/?${next.toString()}#feed`);
  }

  return (
    <section className="relative overflow-hidden border-b border-line surface-sunken">
      <div className="mx-auto max-w-3xl px-4 pt-14 pb-10 text-center sm:pt-20">
        <p className="animate-rise font-deva text-sm font-bold tracking-widest text-saffron uppercase">
          हर मुश्किल का देसी हल
        </p>

        <h1 className="animate-rise mt-3 text-4xl leading-[0.95] text-balance sm:text-6xl">
          What problem are
          <br />
          you facing?
        </h1>

        <p className="animate-rise mx-auto mt-4 max-w-lg text-base text-muted">
          {total.toLocaleString("en-IN")} jugaads from Indian homes. No shopping list, no
          subscription — just what people already do with what they already have.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            search(value.trim());
          }}
          className="animate-rise mx-auto mt-7 flex max-w-xl items-center gap-2 rounded-full border-2 border-ink/15 surface-raised p-1.5 pl-5 shadow-lg focus-within:border-saffron dark:border-white/15"
        >
          <Search className="size-5 shrink-0 text-muted" aria-hidden />
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="power cut, leaking tap, mosquito…"
            aria-label="Search jugaads by problem"
            className="h-10 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
          />
          <button
            type="submit"
            className="h-10 shrink-0 rounded-full bg-saffron px-5 text-sm font-bold text-white transition hover:brightness-110"
          >
            Find hack
          </button>
        </form>
      </div>

      {/* Signature: the problem ticker. Everything on it is one tap from a fix. */}
      <div className="relative border-t border-line py-3">
        <div className="flex w-max animate-ticker gap-2 hover:[animation-play-state:paused]">
          {[...PROBLEM_PROMPTS, ...PROBLEM_PROMPTS].map((p, i) => (
            <button
              key={`${p}-${i}`}
              type="button"
              onClick={() => search(p)}
              className="surface-raised shrink-0 rounded-full border border-line px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition hover:border-saffron hover:text-saffron"
            >
              {p}
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[var(--surface-sunken)] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[var(--surface-sunken)] to-transparent" />
      </div>
    </section>
  );
}
