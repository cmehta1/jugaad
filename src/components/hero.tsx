"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { PROBLEM_PROMPTS } from "@/lib/categories";

/**
 * The wall behind the headline: things people actually say when a jugaad
 * works. Three faces on purpose — the display face for the loud ones,
 * Devanagari for the ones that only land in Hindi, body italic for the
 * muttered asides.
 *
 * Laid out in two lanes rather than scattered. The headline column is 768px
 * wide and centred, which leaves roughly 300px down each side; every phrase is
 * sized to fit its lane and slotted at a fixed vertical rhythm so none of them
 * collide with each other or with the headline. Scattering them freely looked
 * better in theory and produced thirteen overlaps in practice.
 *
 * Side lanes only exist once the viewport is wider than the 768px headline
 * column plus room to breathe, so they start at xl. Below that — phones and
 * tablets both — it is two short phrases above the kicker and nothing else.
 */
const SAYINGS = [
  // --- phone + desktop
  { t: "Chal jayega",             f: "font-display font-extrabold", s: "text-base xl:text-4xl", pos: "top-[2%] left-[5%] xl:top-[53%] xl:left-auto xl:right-[7%]",   rot: -5 },
  { t: "Ho jayega",               f: "font-display font-extrabold", s: "text-base xl:text-3xl", pos: "top-[2%] right-[5%] xl:top-[80%] xl:right-[10%]",               rot: 6 },

  // --- left lane, desktop only
  { t: "America kya kehta tha?",  f: "font-display font-extrabold", s: "xl:text-xl",  pos: "hidden xl:block xl:top-[7%] sm:left-[2%]",  rot: -6 },
  { t: "जुगाड़ ही जीवन है",        f: "font-deva font-bold",         s: "xl:text-2xl", pos: "hidden xl:block xl:top-[25%] sm:left-[3%]", rot: -4 },
  { t: "Mummy ka nuskha",         f: "font-display font-extrabold", s: "xl:text-2xl", pos: "hidden xl:block xl:top-[43%] sm:left-[2%]", rot: 5 },
  { t: "YouTube pe dekha tha",    f: "font-body italic",            s: "xl:text-lg",  pos: "hidden xl:block xl:top-[61%] sm:left-[4%]", rot: 3 },
  { t: "देसी दिमाग",               f: "font-deva font-bold",         s: "xl:text-3xl", pos: "hidden xl:block xl:top-[78%] sm:left-[3%]", rot: 7 },

  // --- right lane, desktop only
  { t: "Hum karte hain prabandh", f: "font-display font-extrabold", s: "xl:text-lg",   pos: "hidden xl:block xl:top-[8%] sm:right-[2%]",  rot: 5 },
  { t: "aap chinta mat kijiye",   f: "font-body italic",             s: "xl:text-base", pos: "hidden xl:block xl:top-[21%] sm:right-[4%]", rot: 5 },
  { t: "काम चल जाएगा",             f: "font-deva font-bold",          s: "xl:text-2xl",  pos: "hidden xl:block xl:top-[37%] sm:right-[3%]", rot: -4 },
  { t: "Tape laga do",            f: "font-body font-bold",          s: "xl:text-2xl",  pos: "hidden xl:block xl:top-[69%] sm:right-[5%]", rot: 6 },
];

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
    <section className="relative isolate overflow-hidden border-b border-line surface-sunken">
      {/* Decoration only, so aria-hidden. The balance to hold here is that the
          sayings have to be legible enough to read but never compete with the
          headline — hence a strong tint on the words and a tight scrim that
          only clears the very centre. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none">
        {SAYINGS.map(({ t, f, s: size, pos, rot }) => (
          <span
            key={t}
            data-saying
            className={`absolute whitespace-nowrap text-ink/30 dark:text-white/25 ${f} ${size} ${pos}`}
            style={{ transform: `rotate(${rot}deg)` }}
          >
            {t}
          </span>
        ))}

        {/* Scrim: clears a tight ellipse under the headline and search box, and
            leaves the corners alone so the words there stay readable. */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_78%_44%_at_50%_42%,var(--surface-sunken)_50%,color-mix(in_oklab,var(--surface-sunken)_74%,transparent)_76%,transparent_100%)] sm:bg-[radial-gradient(ellipse_46%_54%_at_50%_44%,var(--surface-sunken)_46%,color-mix(in_oklab,var(--surface-sunken)_72%,transparent)_72%,transparent_100%)]" />
      </div>

      <div className="relative mx-auto max-w-3xl px-4 pt-14 pb-10 text-center sm:pt-20">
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

        {/* The other half of the proposition, right where the eye already is.
            The header button is a 40px icon on a phone and the footer CTA is
            several screens down; on mobile this is the only prompt to
            contribute that anyone actually sees. */}
        <div className="animate-rise mt-5 flex flex-col items-center gap-2">
          <p className="text-sm text-muted">
            Koi jugaad aata hai jo yahan nahi hai?
          </p>
          <Link href="/submit">
            <Button size="lg" variant="ink" className="px-7">
              <Plus /> Add your jugaad
            </Button>
          </Link>
        </div>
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
