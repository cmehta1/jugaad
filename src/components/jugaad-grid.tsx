import type { Jugaad } from "@/lib/types";
import { JugaadCard } from "./jugaad-card";

/**
 * A real grid, not CSS columns. Masonry staggered every card to a different
 * height and left ragged gaps along the bottom of each row; rows of equal
 * height read as a catalogue, which is what this is.
 *
 * Columns key off the *container*, not the viewport. The related strip on a
 * jugaad page sits in a 736px column, and viewport breakpoints were squeezing
 * four cards into it — hence the cramped, clipped cards.
 */
export function JugaadGrid({ jugaads }: { jugaads: Jugaad[] }) {
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 @lg:grid-cols-2 @4xl:grid-cols-3 @6xl:grid-cols-4">
        {jugaads.map((jugaad, i) => (
          <JugaadCard key={jugaad.id} jugaad={jugaad} priority={i < 4} />
        ))}
      </div>
    </div>
  );
}
