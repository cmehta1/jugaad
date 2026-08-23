import type { Jugaad } from "@/lib/types";
import { JugaadCard } from "./jugaad-card";

export function JugaadGrid({ jugaads }: { jugaads: Jugaad[] }) {
  return (
    <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 xl:columns-4">
      {jugaads.map((jugaad, i) => (
        <JugaadCard key={jugaad.id} jugaad={jugaad} priority={i < 4} />
      ))}
    </div>
  );
}
