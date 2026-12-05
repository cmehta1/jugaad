import Image from "next/image";
import { categoryOf } from "@/lib/categories";
import { hashIndex } from "@/lib/utils";
import type { Jugaad } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Photo, video, or — when neither exists — a woven block-print panel built
 * from the category's own colours. Seeded so a jugaad always looks the same.
 */
export function JugaadMedia({
  jugaad,
  className,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 400px",
  interactive = true,
  fit = "cover",
}: {
  jugaad: Jugaad;
  className?: string;
  priority?: boolean;
  sizes?: string;
  /** Cards sit inside a link, so their video plays silently without controls. */
  interactive?: boolean;
  /**
   * Cards crop to a uniform grid; the detail page must not. A portrait photo
   * in a 16/10 box with object-cover shows only a horizontal slice of itself,
   * which is exactly the frame the photographer did not choose.
   */
  fit?: "cover" | "contain";
}) {
  // Video is not accepted any more. The column and the nine existing rows are
  // left untouched — nothing is deleted — but nothing renders a <video>, so
  // those clips stop being fetched. Autoplaying them in the feed was pulling
  // 20 MB on every homepage visit, the whole month's free egress in about 250
  // page views.

  if (jugaad.image_url) {
    // The bundled seed art is SVG. The optimiser rejects SVG unless the whole
    // app opts into `dangerouslyAllowSVG`, which would also apply to uploaded
    // media — so skip optimisation for vectors instead. They are ~3KB already.
    const isVector = jugaad.image_url.endsWith(".svg");
    return (
      <Image
        src={jugaad.image_url}
        alt={jugaad.title}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={isVector}
        className={cn(fit === "contain" ? "object-contain" : "object-cover", className)}
      />
    );
  }

  return <CategoryPanel jugaad={jugaad} className={className} />;
}

/**
 * The woven block-print fallback, drawn from the category's own two colours
 * and seeded off the jugaad id so a given card always looks the same. Used
 * when there is no media at all, and as the stand-in for a video in the feed.
 */
function CategoryPanel({ jugaad, className }: { jugaad: Jugaad; className?: string }) {
  const category = categoryOf(jugaad.category);
  const angle = [135, 45, 200, 315][hashIndex(jugaad.id, 4)];

  return (
    <div
      className={cn("relative h-full w-full overflow-hidden", className)}
      style={{ background: `linear-gradient(${angle}deg, ${category.from}, ${category.to})` }}
      aria-hidden
    >
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(255,255,255,.55) 0 2px, transparent 2px 13px), repeating-linear-gradient(-45deg, rgba(0,0,0,.16) 0 2px, transparent 2px 13px)",
        }}
      />
      <span className="absolute inset-0 grid place-items-center text-6xl drop-shadow-lg">
        {category.emoji}
      </span>
    </div>
  );
}
