import { AlertTriangle, CircleCheck, Lightbulb, MapPin, Package } from "lucide-react";
import { cn, scriptFont } from "@/lib/utils";
import type { Dict } from "@/lib/i18n/types";
import type { Jugaad } from "@/lib/types";

type Labels = Pick<Dict, "kahan" | "saman" | "kaise" | "kyun" | "kabNahi" | "saavdhani">;

function Section({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof MapPin;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="flex items-center gap-2 text-xs font-bold tracking-wide text-muted uppercase">
        <Icon className="size-4 shrink-0" aria-hidden /> {label}
      </h2>
      <div className="mt-2 text-lg leading-relaxed">{children}</div>
    </section>
  );
}

/**
 * The structured jugaad: where it applies, what you need, the steps, the
 * mechanism, and where it stops working.
 *
 * Only rendered when the row actually carries the recipe — see `hasRecipe`.
 * The order is the order a reader needs it in: they check whether it applies
 * to them and whether they have the things before they read any steps.
 *
 * Saavdhani sits above the steps, not at the end, because a warning a reader
 * meets after they have already done the thing is not a warning.
 */
export function JugaadRecipe({ jugaad: j, t }: { jugaad: Jugaad; t: Labels }) {
  return (
    <div className="mt-7 flex flex-col gap-7">
      {j.kahan && (
        <Section icon={MapPin} label={t.kahan}>
          <p className={scriptFont(j.kahan)}>{j.kahan}</p>
        </Section>
      )}

      {j.saman.length > 0 && (
        <Section icon={Package} label={t.saman}>
          <ul className="flex flex-wrap gap-2">
            {j.saman.map((item) => (
              <li
                key={item}
                className={cn(
                  "surface-sunken rounded-full border border-line px-3 py-1 text-base font-semibold",
                  scriptFont(item)
                )}
              >
                {item}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {j.saavdhani && (
        <aside className="rounded-card border-2 border-mirchi/60 bg-mirchi/10 p-4">
          <h2 className="flex items-center gap-2 text-xs font-bold tracking-wide text-mirchi uppercase">
            <AlertTriangle className="size-4 shrink-0" aria-hidden /> {t.saavdhani}
          </h2>
          <p className={cn("mt-2 leading-relaxed font-semibold", scriptFont(j.saavdhani))}>
            {j.saavdhani}
          </p>
        </aside>
      )}

      {j.kaise.length > 0 && (
        <Section icon={CircleCheck} label={t.kaise}>
          <ol className="flex flex-col gap-3">
            {j.kaise.map((step, n) => (
              <li key={step} className="flex gap-3">
                <span
                  aria-hidden
                  className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-saffron text-sm font-extrabold text-white"
                >
                  {n + 1}
                </span>
                <span className={scriptFont(step)}>{step}</span>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {j.kyun && (
        <Section icon={Lightbulb} label={t.kyun}>
          <div className="border-l-4 border-saffron pl-5">
            <p className={scriptFont(j.kyun)}>{j.kyun}</p>
          </div>
        </Section>
      )}

      {j.kab_nahi && (
        <Section icon={AlertTriangle} label={t.kabNahi}>
          <div className="border-l-4 border-mirchi pl-5">
            <p className={scriptFont(j.kab_nahi)}>{j.kab_nahi}</p>
          </div>
        </Section>
      )}
    </div>
  );
}
