import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { JugaadGrid } from "@/components/jugaad-grid";
import { JugaadMedia } from "@/components/jugaad-media";
import { JugaadRecipe } from "@/components/jugaad-recipe";
import { ShareButton } from "@/components/share-button";
import { VoteButtons } from "@/components/vote-buttons";
import Image from "next/image";
import { categoryOf } from "@/lib/categories";
import { getDict } from "@/lib/i18n";
import { hasRecipe } from "@/lib/recipe";
import { getFeed, getJugaad } from "@/lib/supabase/queries";
import { cn, scriptFont, timeAgo } from "@/lib/utils";

export const revalidate = 120;

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const jugaad = await getJugaad(id);
  if (!jugaad) return { title: "Jugaad not found" };

  return {
    title: jugaad.title,
    description: jugaad.description.slice(0, 180),
    openGraph: {
      title: jugaad.title,
      description: jugaad.description.slice(0, 180),
      type: "article",
      url: `/j/${jugaad.id}`,
    },
    twitter: { card: "summary_large_image", title: jugaad.title },
  };
}

export default async function JugaadPage({ params }: { params: Params }) {
  const { id } = await params;
  const jugaad = await getJugaad(id);
  if (!jugaad || jugaad.status !== "approved") notFound();

  const t = await getDict();
  const category = categoryOf(jugaad.category);
  // image_urls holds every photo including the cover; rows created before the
  // gallery existed have an empty array and only image_url.
  const extraPhotos = (jugaad.image_urls ?? []).filter((u) => u && u !== jugaad.image_url);
  const related = (await getFeed({ cat: jugaad.category, sort: "top", limit: 9 })).filter(
    (j) => j.id !== jugaad.id
  );

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-muted hover:text-saffron"
      >
        <ArrowLeft className="size-4" /> All jugaads
      </Link>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Link
          href={`/?cat=${category.id}`}
          className="surface-sunken inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold hover:text-saffron"
        >
          <span aria-hidden>{category.emoji}</span> {category.label}
          <span className="font-deva opacity-60">{category.hindi}</span>
        </Link>
        <span className="inline-flex items-center gap-1 text-sm text-muted">
          <Clock className="size-3.5" /> {timeAgo(jugaad.created_at)}
        </span>
      </div>

      <h1 className="mt-3 text-4xl leading-[1.05] text-balance sm:text-5xl">{jugaad.title}</h1>

      {/* Taller on a phone, where portrait photos are the norm, and
          object-contain so the whole frame is visible. The sunken backdrop
          makes the letterboxing read as deliberate rather than broken. */}
      {/* The cover, then any extra photos underneath. object-contain because a
          phone photo is portrait and cropping it to a landscape box shows a
          strip of the middle — not the frame the photographer chose. */}
      <div className="surface-sunken relative mt-6 aspect-[4/5] overflow-hidden rounded-card border border-line sm:aspect-[16/10]">
        <JugaadMedia
          jugaad={jugaad}
          priority
          fit="contain"
          sizes="(max-width: 768px) 100vw, 768px"
        />
      </div>

      {extraPhotos.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          {extraPhotos.map((url, n) => (
            <div
              key={url}
              className="surface-sunken relative aspect-[4/3] overflow-hidden rounded-xl border border-line"
            >
              <Image
                src={url}
                alt={`${jugaad.title} — photo ${n + 2}`}
                fill
                sizes="(max-width: 768px) 50vw, 380px"
                className="object-contain"
              />
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <VoteButtons jugaad={jugaad} />
        <ShareButton id={jugaad.id} title={jugaad.title} />
      </div>

      {hasRecipe(jugaad) ? (
        <>
          <p className={cn("mt-7 text-xl leading-relaxed font-semibold", scriptFont(jugaad.description))}>
            {jugaad.description}
          </p>
          <JugaadRecipe jugaad={jugaad} t={t} />
        </>
      ) : (
        /* Rows written before the structured format: one paragraph, as before. */
        <div className="mt-7 border-l-4 border-saffron pl-5">
          <p className={cn("text-lg leading-relaxed whitespace-pre-line", scriptFont(jugaad.description))}>
            {jugaad.description}
          </p>
        </div>
      )}

      {jugaad.problem_tags.length > 0 && (
        <div className="mt-7">
          <p className="mb-2 text-xs font-bold tracking-wide text-muted uppercase">Solves</p>
          <div className="flex flex-wrap gap-2">
            {jugaad.problem_tags.map((tag) => (
              <Link
                key={tag}
                href={`/?q=${encodeURIComponent(tag)}`}
                className="surface-sunken rounded-lg px-3 py-1.5 text-sm font-semibold hover:text-saffron"
              >
                #{tag}
              </Link>
            ))}
          </div>
        </div>
      )}

      <p className="mt-8 border-t border-line pt-5 text-sm text-muted">
        Shared by <span className="font-bold text-[var(--text)]">{jugaad.submitter_name}</span>
      </p>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-2xl">More {category.label} jugaads</h2>
          <JugaadGrid jugaads={related.slice(0, 6)} />
        </section>
      )}
    </article>
  );
}
