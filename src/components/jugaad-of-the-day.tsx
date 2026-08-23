import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categoryOf } from "@/lib/categories";
import type { Jugaad } from "@/lib/types";
import { JugaadMedia } from "./jugaad-media";
import { VoteButtons } from "./vote-buttons";
import { ShareButton } from "./share-button";

export function JugaadOfTheDay({ jugaad }: { jugaad: Jugaad }) {
  const category = categoryOf(jugaad.category);
  const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    timeZone: "Asia/Kolkata",
  });

  return (
    <section className="mx-auto max-w-7xl px-4 pt-10">
      {/* Three items in one row wrap into a mess on a phone; below sm the
          Hindi and the date share a line under the heading instead. */}
      <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 className="w-full text-2xl sm:w-auto sm:text-3xl">Jugaad of the day</h2>
        <span className="font-deva text-sm text-muted">आज का जुगाड़</span>
        <span className="ml-auto text-sm font-semibold text-muted">{today}</span>
      </div>

      <article className="surface-raised relative overflow-hidden rounded-card border-2 border-ink/12 shadow-xl dark:border-white/12">
        <span aria-hidden className="rule-print absolute inset-x-0 top-0 h-1.5" />

        <div className="grid gap-0 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[380px]">
            <JugaadMedia
              jugaad={jugaad}
              priority
              sizes="(max-width: 768px) 100vw, 640px"
            />
          </div>

          <div className="flex flex-col justify-center gap-4 p-6 sm:p-9">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-marigold px-3 py-1 text-xs font-black tracking-wider text-ink uppercase">
                ⭐ Pick of the day
              </span>
              <span className="surface-sunken inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold">
                <span aria-hidden>{category.emoji}</span> {category.label}
              </span>
            </div>

            <Link href={`/j/${jugaad.id}`}>
              <h3 className="text-3xl leading-[1.05] text-balance hover:text-saffron sm:text-4xl">
                {jugaad.title}
              </h3>
            </Link>

            <p className="clamp-3 leading-relaxed text-muted">{jugaad.description}</p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <VoteButtons jugaad={jugaad} />
              <ShareButton id={jugaad.id} title={jugaad.title} />
            </div>

            <Link
              href={`/j/${jugaad.id}`}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-saffron hover:gap-2.5"
            >
              Read the full jugaad <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </article>
    </section>
  );
}
